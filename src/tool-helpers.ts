import { TrelloApiError } from './trello-client.js';

interface ToolTextResult {
  [x: string]: unknown;
  content: [{ type: 'text'; text: string }];
  isError?: true;
}

export async function toToolResult<T>(fn: () => Promise<T>): Promise<ToolTextResult> {
  try {
    const data = await fn();
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
  } catch (err) {
    if (err instanceof TrelloApiError) {
      return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
    }
    throw err;
  }
}
