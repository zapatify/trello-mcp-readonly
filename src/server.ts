import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TrelloClient } from './trello-client.js';
import { registerListBoardsTool } from './tools/list-boards.js';
import { registerGetBoardTool } from './tools/get-board.js';
import { registerGetListCardsTool } from './tools/get-list-cards.js';
import { registerGetCardTool } from './tools/get-card.js';
import { registerGetCardCommentsTool } from './tools/get-card-comments.js';
import { registerSearchCardsTool } from './tools/search-cards.js';

export function createServer(trelloClient: TrelloClient): McpServer {
  const server = new McpServer({ name: 'trello-mcp-readonly', version: '0.1.0' });

  registerListBoardsTool(server, trelloClient);
  registerGetBoardTool(server, trelloClient);
  registerGetListCardsTool(server, trelloClient);
  registerGetCardTool(server, trelloClient);
  registerGetCardCommentsTool(server, trelloClient);
  registerSearchCardsTool(server, trelloClient);

  return server;
}
