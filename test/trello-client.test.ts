import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from './mocks/server.js';
import { TrelloClient, TrelloApiError } from '../src/trello-client.js';

describe('TrelloClient', () => {
  it('injects key and token and returns parsed JSON on a successful GET', async () => {
    server.use(
      http.get('https://api.trello.com/1/boards/abc123', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('key')).toBe('test-key');
        expect(url.searchParams.get('token')).toBe('test-token');
        return HttpResponse.json({ id: 'abc123', name: 'Test Board' });
      }),
    );

    const client = new TrelloClient({ apiKey: 'test-key', token: 'test-token' });
    const result = await client.get<{ id: string; name: string }>('/boards/abc123');

    expect(result).toEqual({ id: 'abc123', name: 'Test Board' });
  });

  it('merges extra query params alongside auth params', async () => {
    server.use(
      http.get('https://api.trello.com/1/boards/abc123', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('fields')).toBe('id,name');
        return HttpResponse.json({ id: 'abc123', name: 'Test Board' });
      }),
    );

    const client = new TrelloClient({ apiKey: 'test-key', token: 'test-token' });
    await client.get('/boards/abc123', { fields: 'id,name' });
  });

  it('throws TrelloApiError carrying status and body on a non-2xx response', async () => {
    server.use(
      http.get('https://api.trello.com/1/boards/missing', () =>
        HttpResponse.text('board not found', { status: 404 }),
      ),
    );

    const client = new TrelloClient({ apiKey: 'test-key', token: 'test-token' });

    await expect(client.get('/boards/missing')).rejects.toMatchObject({
      status: 404,
      body: 'board not found',
    });
    await expect(client.get('/boards/missing')).rejects.toBeInstanceOf(TrelloApiError);
  });
});
