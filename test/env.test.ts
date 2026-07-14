import { describe, it, expect, afterEach } from 'vitest';
import { requiredEnv, parseAllowedBoardIds } from '../src/env.js';

describe('requiredEnv', () => {
  afterEach(() => {
    delete process.env.TEST_VAR;
  });

  it('returns the value when the env var is set', () => {
    process.env.TEST_VAR = 'hello';
    expect(requiredEnv('TEST_VAR')).toBe('hello');
  });

  it('throws when the env var is missing', () => {
    expect(() => requiredEnv('TEST_VAR')).toThrow('TEST_VAR is required. See .env.example.');
  });
});

describe('parseAllowedBoardIds', () => {
  it('returns undefined when raw is undefined', () => {
    expect(parseAllowedBoardIds(undefined)).toBeUndefined();
  });

  it('returns undefined when raw is an empty string', () => {
    expect(parseAllowedBoardIds('')).toBeUndefined();
  });

  it('splits and trims a comma-separated list', () => {
    expect(parseAllowedBoardIds('abc123, def456 ,ghi789')).toEqual([
      'abc123',
      'def456',
      'ghi789',
    ]);
  });
});
