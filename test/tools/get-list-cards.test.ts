import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server.js';
import { connectToolServer } from '../helpers/connect-tool.js';
import { registerGetListCardsTool } from '../../src/tools/get-list-cards.js';
import { TrelloClient } from '../../src/trello-client.js';

function textOf(result: unknown): string {
  // SDK's `callTool()` return type is a union; the test transport always returns
  // the modern CallToolResult shape at runtime. Cast to access content.
  const content = (result as { content: { type: string; text: string }[] }).content;
  return content[0].text;
}

const CARD = {
  id: 'c1',
  name: 'Card One',
  desc: 'Description',
  url: 'https://trello.com/c/c1',
  labels: [{ id: 'lbl1', name: 'Bug', color: 'red' }],
  due: null,
};

describe('get_list_cards tool', () => {
  it('returns cards in the list', async () => {
    server.use(
      http.get('https://api.trello.com/1/lists/l1/cards', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('fields')).toBe('id,name,desc,url,labels,due');
        return HttpResponse.json([CARD]);
      }),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetListCardsTool, trelloClient);

    const result = await client.callTool({ name: 'get_list_cards', arguments: { id: 'l1' } });

    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual([CARD]);
  });

  it('surfaces a 404 as an MCP tool error', async () => {
    server.use(
      http.get('https://api.trello.com/1/lists/missing/cards', () =>
        HttpResponse.text('list not found', { status: 404 }),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetListCardsTool, trelloClient);

    const result = await client.callTool({ name: 'get_list_cards', arguments: { id: 'missing' } });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('404');
  });
});
