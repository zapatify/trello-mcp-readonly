import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from '../trello-client.js';
import { toToolResult } from '../tool-helpers.js';
import type { TrelloCardSummary } from '../types.js';

export function registerGetListCardsTool(server: McpServer, trelloClient: TrelloClient): void {
  server.registerTool(
    'get_list_cards',
    {
      description: 'Get the cards in a Trello list (id, name, description, url, labels, due date).',
      inputSchema: { id: z.string().describe('The Trello list ID') },
    },
    async ({ id }) =>
      toToolResult(() =>
        trelloClient.get<TrelloCardSummary[]>(`/lists/${id}/cards`, {
          fields: 'id,name,desc,url,labels,due',
        }),
      ),
  );
}
