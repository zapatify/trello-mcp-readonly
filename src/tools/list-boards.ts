import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from '../trello-client.js';
import { toToolResult } from '../tool-helpers.js';
import type { TrelloBoard } from '../types.js';

export function registerListBoardsTool(server: McpServer, trelloClient: TrelloClient): void {
  server.registerTool(
    'list_boards',
    {
      description:
        "List all Trello boards visible to the configured account (or the boards in TRELLO_ALLOWED_BOARD_IDS, if set).",
      inputSchema: {},
    },
    async () =>
      toToolResult(async () => {
        const boards = await trelloClient.get<TrelloBoard[]>('/members/me/boards', {
          fields: 'id,name,url',
        });
        return trelloClient.allowedBoardIds?.length
          ? boards.filter((board) => trelloClient.allowedBoardIds!.includes(board.id))
          : boards;
      }),
  );
}
