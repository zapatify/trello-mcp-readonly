import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from '../trello-client.js';
import { toToolResult } from '../tool-helpers.js';
import type { TrelloCardDetail } from '../types.js';

export function registerGetCardTool(server: McpServer, trelloClient: TrelloClient): void {
  server.registerTool(
    'get_card',
    {
      description:
        'Get full detail for a single Trello card: description, labels, due date, members, and checklists.',
      inputSchema: { id: z.string().describe('The Trello card ID') },
    },
    async ({ id }) =>
      toToolResult(() =>
        trelloClient.get<TrelloCardDetail>(`/cards/${id}`, {
          fields: 'id,name,desc,url,labels,due',
          members: 'true',
          member_fields: 'id,fullName,username',
          checklists: 'all',
          checklist_fields: 'id,name',
        }),
      ),
  );
}
