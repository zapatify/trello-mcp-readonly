import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server.js';
import { connectToolServer } from '../helpers/connect-tool.js';
import { registerListBoardsTool } from '../../src/tools/list-boards.js';
import { TrelloClient } from '../../src/trello-client.js';

function textOf(result: unknown): string {
  const content = (result as { content: { type: string; text: string }[] }).content;
  return content[0].text;
}

describe('list_boards tool', () => {
  it('returns boards with id, name, url', async () => {
    server.use(
      http.get('https://api.trello.com/1/members/me/boards', () =>
        HttpResponse.json([{ id: 'b1', name: 'Board One', url: 'https://trello.com/b/b1' }]),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connectToolServer(registerListBoardsTool, trelloClient);

    const result = await client.callTool({ name: 'list_boards', arguments: {} });

    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result))).toEqual([
      { id: 'b1', name: 'Board One', url: 'https://trello.com/b/b1' },
    ]);
  });

  it('filters boards to TRELLO_ALLOWED_BOARD_IDS when set', async () => {
    server.use(
      http.get('https://api.trello.com/1/members/me/boards', () =>
        HttpResponse.json([
          { id: 'b1', name: 'Board One', url: 'https://trello.com/b/b1' },
          { id: 'b2', name: 'Board Two', url: 'https://trello.com/b/b2' },
        ]),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't', allowedBoardIds: ['b1'] });
    const client = await connectToolServer(registerListBoardsTool, trelloClient);

    const result = await client.callTool({ name: 'list_boards', arguments: {} });

    expect(JSON.parse(textOf(result))).toEqual([
      { id: 'b1', name: 'Board One', url: 'https://trello.com/b/b1' },
    ]);
  });

  it('surfaces a 401 as an MCP tool error carrying the status', async () => {
    server.use(
      http.get('https://api.trello.com/1/members/me/boards', () =>
        HttpResponse.text('invalid key', { status: 401 }),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'bad', token: 'bad' });
    const client = await connectToolServer(registerListBoardsTool, trelloClient);

    const result = await client.callTool({ name: 'list_boards', arguments: {} });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('401');
  });
});
