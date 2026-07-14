import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { TrelloClient } from './trello-client.js';
import { createServer } from './server.js';
import { requiredEnv, parseAllowedBoardIds } from './env.js';

const trelloClient = new TrelloClient({
  apiKey: requiredEnv('TRELLO_API_KEY'),
  token: requiredEnv('TRELLO_TOKEN'),
  allowedBoardIds: parseAllowedBoardIds(process.env.TRELLO_ALLOWED_BOARD_IDS),
});

const server = createServer(trelloClient);
const transport = new StdioServerTransport();
await server.connect(transport);
