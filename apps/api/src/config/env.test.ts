import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

const base = { DATABASE_URL: 'postgresql://u:p@localhost:5432/db' };

describe('loadEnv', () => {
  it('applies defaults', () => {
    expect(loadEnv(base)).toEqual({
      PORT: 4000,
      DATABASE_URL: base.DATABASE_URL,
      DATABASE_CA_CERT: undefined,
      CORS_ORIGINS: [],
    });
  });

  it('rejects a missing or malformed database URL', () => {
    expect(() => loadEnv({})).toThrow();
    expect(() => loadEnv({ DATABASE_URL: 'not a url' })).toThrow();
  });

  it('splits CORS origins and reads the CA certificate', () => {
    const env = loadEnv({
      ...base,
      CORS_ORIGINS: 'https://a.example,https://b.example',
      DATABASE_CA_CERT: 'PEM',
    });
    expect(env.CORS_ORIGINS).toEqual(['https://a.example', 'https://b.example']);
    expect(env.DATABASE_CA_CERT).toBe('PEM');
  });

  it('treats an empty CA certificate as unset', () => {
    expect(loadEnv({ ...base, DATABASE_CA_CERT: '  ' }).DATABASE_CA_CERT).toBeUndefined();
  });
});
