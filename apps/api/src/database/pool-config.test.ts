import { describe, expect, it } from 'vitest';
import { buildPoolConfig } from './pool-config.js';

const url = 'postgresql://user:pass@host.example:25060/app?sslmode=require';

describe('buildPoolConfig', () => {
  it('uses the URL unchanged without a CA certificate', () => {
    expect(buildPoolConfig({ DATABASE_URL: url, DATABASE_CA_CERT: undefined })).toEqual({
      connectionString: url,
    });
  });

  it('verifies the server against the CA certificate and drops sslmode from the URL', () => {
    const config = buildPoolConfig({ DATABASE_URL: url, DATABASE_CA_CERT: 'PEM' });
    expect(config.ssl).toEqual({ ca: 'PEM', rejectUnauthorized: true });
    expect(config.connectionString).not.toContain('sslmode');
    expect(config.connectionString).toContain('host.example:25060/app');
  });
});
