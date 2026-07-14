import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server as mockServer } from './mocks/server.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../src/server.js';
import { TrelloClient } from '../src/trello-client.js';

async function connect(mcpServer: ReturnType<typeof createServer>): Promise<Client> {
  const client = new Client({ name: 'test-client', version: '0.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([client.connect(clientTransport), mcpServer.connect(serverTransport)]);
  return client;
}

describe('createServer', () => {
  it('registers all six read-only tools and no others', async () => {
    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connect(createServer(trelloClient));

    const { tools } = await client.listTools();
    const names = tools.map((tool) => tool.name).sort();

    expect(names).toEqual([
      'get_board',
      'get_card',
      'get_card_comments',
      'get_list_cards',
      'list_boards',
      'search_cards',
    ]);
  });

  it('wires a real end-to-end call through to the Trello API', async () => {
    mockServer.use(
      http.get('https://api.trello.com/1/members/me/boards', () =>
        HttpResponse.json([{ id: 'b1', name: 'Board One', url: 'https://trello.com/b/b1' }]),
      ),
    );

    const trelloClient = new TrelloClient({ apiKey: 'k', token: 't' });
    const client = await connect(createServer(trelloClient));

    const result = await client.callTool({ name: 'list_boards', arguments: {} });
    const text = (result.content as { type: string; text: string }[])[0].text;

    expect(JSON.parse(text)).toEqual([{ id: 'b1', name: 'Board One', url: 'https://trello.com/b/b1' }]);
  });
});
