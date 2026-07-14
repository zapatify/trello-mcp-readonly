import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server.js';
import { connectToolServer } from '../helpers/connect-tool.js';
import { registerGetCardCommentsTool } from '../../src/tools/get-card-comments.js';
import { TrelloClient } from '../../src/trello-client.js';

function textOf(result: unknown): string {
  // SDK's `callTool()` return type is a union; the test transport always returns
  // the modern CallToolResult shape at runtime. Cast to access content.
  return (result as { content: { type: string; text: string }[] }).content[0].text;
}

describe('get_card_comments tool', () => {
  it('returns comments filtered to commentCard actions', async () => {
    server.use(
      http.get('https://api.trello.com/1/cards/c1/actions', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('filter')).toBe('commentCard');
        return HttpResponse.json([
          {
            id: 'a1',
            date: '2026-07-14T00:00:00.000Z',
            data: { text: 'Looks good' },
            memberCreator: { id: 'm1', fullName: 'Rich Zapata', username: 'rzapata' },
          },
        ]);
      }),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetCardCommentsTool, trelloClient);

    const result = await client.callTool({ name: 'get_card_comments', arguments: { id: 'c1' } });

    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual([
      {
        id: 'a1',
        date: '2026-07-14T00:00:00.000Z',
        text: 'Looks good',
        memberCreator: { id: 'm1', fullName: 'Rich Zapata', username: 'rzapata' },
      },
    ]);
  });

  it('surfaces a 404 as an MCP tool error', async () => {
    server.use(
      http.get('https://api.trello.com/1/cards/missing/actions', () =>
        HttpResponse.text('card not found', { status: 404 }),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerGetCardCommentsTool, trelloClient);

    const result = await client.callTool({
      name: 'get_card_comments',
      arguments: { id: 'missing' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('404');
  });
});
