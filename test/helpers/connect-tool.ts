import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { TrelloClient } from '../../src/trello-client.js';

export async function connectToolServer(
  register: (server: McpServer, trelloClient: TrelloClient) => void,
  trelloClient: TrelloClient,
): Promise<Client> {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' });
  register(server, trelloClient);

  const client = new Client({ name: 'test-client', version: '0.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);

  return client;
}

export function textOf(result: unknown): string {
  // SDK's `callTool()` return type is a union; the test transport always returns
  // the modern CallToolResult shape at runtime. Cast to access content.
  return (result as { content: { type: string; text: string }[] }).content[0].text;
}
