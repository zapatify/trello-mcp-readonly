import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from '../trello-client.js';
import { toToolResult } from '../tool-helpers.js';
import type { TrelloComment, TrelloMember } from '../types.js';

interface TrelloCommentAction {
  id: string;
  date: string;
  data: { text: string };
  memberCreator: TrelloMember;
}

export function registerGetCardCommentsTool(server: McpServer, trelloClient: TrelloClient): void {
  server.registerTool(
    'get_card_comments',
    {
      description: 'Get the comment history on a Trello card.',
      inputSchema: { id: z.string().describe('The Trello card ID') },
    },
    async ({ id }) =>
      toToolResult(async () => {
        const actions = await trelloClient.get<TrelloCommentAction[]>(`/cards/${id}/actions`, {
          filter: 'commentCard',
        });
        return actions.map(
          (action): TrelloComment => ({
            id: action.id,
            date: action.date,
            text: action.data.text,
            memberCreator: action.memberCreator,
          }),
        );
      }),
  );
}
