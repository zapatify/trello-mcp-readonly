import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server.js';
import { connectToolServer } from '../helpers/connect-tool.js';
import { registerGetBoardTool } from '../../src/tools/get-board.js';
import { TrelloClient } from '../../src/trello-client.js';

function textOf(result: unknown): string {
  // SDK's `callTool()` return type is a union; the test transport always returns
  // the modern CallToolResult shape at runtime. Cast to access content.
  const content = (result as { content: { type: string; text: string }[] }).content;
  return content[0].text;
}

describe('get_board tool', () => {
  it('returns board detail with its open lists embedded', async () => {
    server.use(
      http.get('https://api.trello.com/1/boards/b1', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('lists')).toBe('open');
        return HttpResponse.json({
          id: 'b1',
          name: 'Board One',
          url: 'https://trello.com/b/b1',
          lists: [{ id: 'l1', name: 'To Do' }],
        });
      }),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetBoardTool, trelloClient);

    const result = await client.callTool({ name: 'get_board', arguments: { id: 'b1' } });

    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual({
      id: 'b1',
      name: 'Board One',
      url: 'https://trello.com/b/b1',
      lists: [{ id: 'l1', name: 'To Do' }],
    });
  });

  it('surfaces a 404 as an MCP tool error', async () => {
    server.use(
      http.get('https://api.trello.com/1/boards/missing', () =>
        HttpResponse.text('board not found', { status: 404 }),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetBoardTool, trelloClient);

    const result = await client.callTool({ name: 'get_board', arguments: { id: 'missing' } });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('404');
  });
});
