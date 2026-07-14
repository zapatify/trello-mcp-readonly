import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server.js';
import { connectToolServer } from '../helpers/connect-tool.js';
import { registerSearchCardsTool } from '../../src/tools/search-cards.js';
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
  labels: [],
  due: null,
};

describe('search_cards tool', () => {
  it('searches cards by query string, account-wide when no allow-list is set', async () => {
    server.use(
      http.get('https://api.trello.com/1/search', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('query')).toBe('streamline');
        expect(url.searchParams.get('modelTypes')).toBe('cards');
        expect(url.searchParams.has('idBoards')).toBe(false);
        return HttpResponse.json({ cards: [CARD] });
      }),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerSearchCardsTool, trelloClient);

    const result = await client.callTool({
      name: 'search_cards',
      arguments: { query: 'streamline' },
    });

    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual([CARD]);
  });

  it('scopes the search to TRELLO_ALLOWED_BOARD_IDS when set', async () => {
    server.use(
      http.get('https://api.trello.com/1/search', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('idBoards')).toBe('b1,b2');
        return HttpResponse.json({ cards: [] });
      }),
    );

    const trelloClient = new TrelloClient({
      apiKey: 'k',
      token: 't',
      allowedBoardIds: ['b1', 'b2'],
    });
    const client = await connectToolServer(registerSearchCardsTool, trelloClient);

    await client.callTool({ name: 'search_cards', arguments: { query: 'streamline' } });
  });

  it('surfaces a 401 as an MCP tool error', async () => {
    server.use(
      http.get('https://api.trello.com/1/search', () =>
        HttpResponse.text('invalid token', { status: 401 }),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'bad', token: 'bad' });
    const client = await connectToolServer(registerSearchCardsTool, trelloClient);

    const result = await client.callTool({
      name: 'search_cards',
      arguments: { query: 'streamline' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('401');
  });
});
