import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from '../trello-client.js';
import { toToolResult } from '../tool-helpers.js';
import type { TrelloCardSummary } from '../types.js';

interface TrelloSearchResponse {
  cards: TrelloCardSummary[];
}

export function registerSearchCardsTool(server: McpServer, trelloClient: TrelloClient): void {
  server.registerTool(
    'search_cards',
    {
      description:
        'Search Trello cards by query string, scoped to the account (or to TRELLO_ALLOWED_BOARD_IDS, if set).',
      inputSchema: { query: z.string().describe('The search query') },
    },
    async ({ query }) =>
      toToolResult(async () => {
        const params: Record<string, string> = {
          query,
          modelTypes: 'cards',
          card_fields: 'id,name,desc,url,labels,due',
          cards_limit: '50',
        };
        if (trelloClient.allowedBoardIds?.length) {
          params.idBoards = trelloClient.allowedBoardIds.join(',');
        }
        const result = await trelloClient.get<TrelloSearchResponse>('/search', params);
        return result.cards;
      }),
  );
}
