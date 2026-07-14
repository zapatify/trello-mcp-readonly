import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from '../trello-client.js';
import { toToolResult } from '../tool-helpers.js';
import type { TrelloBoard, TrelloList } from '../types.js';

interface TrelloBoardWithLists extends TrelloBoard {
  lists: TrelloList[];
}

export function registerGetBoardTool(server: McpServer, trelloClient: TrelloClient): void {
  server.registerTool(
    'get_board',
    {
      description: "Get a Trello board's detail (id, name, url) along with its open lists.",
      inputSchema: { id: z.string().describe('The Trello board ID') },
    },
    async ({ id }) =>
      toToolResult(() =>
        trelloClient.get<TrelloBoardWithLists>(`/boards/${id}`, {
          fields: 'id,name,url',
          lists: 'open',
          list_fields: 'id,name',
        }),
      ),
  );
}
