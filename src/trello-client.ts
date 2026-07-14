const TRELLO_API_BASE = 'https://api.trello.com/1';

export class TrelloApiError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(status: number, body: string) {
    super(`Trello API error ${status}: ${body}`);
    this.name = 'TrelloApiError';
    this.status = status;
    this.body = body;
  }
}

export interface TrelloClientOptions {
  apiKey: string;
  token: string;
  allowedBoardIds?: string[];
}

export class TrelloClient {
  private readonly apiKey: string;
  private readonly token: string;
  readonly allowedBoardIds?: string[];

  constructor(options: TrelloClientOptions) {
    this.apiKey = options.apiKey;
    this.token = options.token;
    this.allowedBoardIds = options.allowedBoardIds;
  }

  async get<T>(path: string, query: Record<string, string> = {}): Promise<T> {
    const url = new URL(`${TRELLO_API_BASE}${path}`);
    url.searchParams.set('key', this.apiKey);
    url.searchParams.set('token', this.token);
    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }

    const response = await fetch(url);
    if (!response.ok) {
      const body = await response.text();
      throw new TrelloApiError(response.status, body);
    }
    return (await response.json()) as T;
  }
}
