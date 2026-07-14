import { describe, it, expect } from 'vitest';
import { toToolResult } from '../src/tool-helpers.js';

describe('toToolResult', () => {
  it('rethrows an error that is not a TrelloApiError, unchanged', async () => {
    const boom = new Error('boom');
    await expect(toToolResult(() => Promise.reject(boom))).rejects.toBe(boom);
  });
});
