import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server.js';
import { connectToolServer } from '../helpers/connect-tool.js';
import { registerGetCardTool } from '../../src/tools/get-card.js';
import { TrelloClient } from '../../src/trello-client.js';

function textOf(result: unknown): string {
  // SDK's `callTool()` return type is a union; the test transport always returns
  // the modern CallToolResult shape at runtime. Cast to access content.
  const content = (result as { content: { type: string; text: string }[] }).content;
  return content[0].text;
}

const CARD_DETAIL = {
  id: 'c1',
  name: 'Card One',
  desc: 'Description',
  url: 'https://trello.com/c/c1',
  labels: [{ id: 'lbl1', name: 'Bug', color: 'red' }],
  due: null,
  members: [{ id: 'm1', fullName: 'Rich Zapata', username: 'rzapata' }],
  checklists: [{ id: 'ck1', name: 'Steps', checkItems: [] }],
};

describe('get_card tool', () => {
  it('returns full card detail with members and checklists embedded', async () => {
    server.use(
      http.get('https://api.trello.com/1/cards/c1', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('members')).toBe('true');
        expect(url.searchParams.get('checklists')).toBe('all');
        return HttpResponse.json(CARD_DETAIL);
      }),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetCardTool, trelloClient);

    const result = await client.callTool({ name: 'get_card', arguments: { id: 'c1' } });

    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual(CARD_DETAIL);
  });

  it('surfaces a 404 as an MCP tool error', async () => {
    server.use(
      http.get('https://api.trello.com/1/cards/missing', () =>
        HttpResponse.text('card not found', { status: 404 }),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetCardTool, trelloClient);

    const result = await client.callTool({ name: 'get_card', arguments: { id: 'missing' } });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('404');
  });
});
