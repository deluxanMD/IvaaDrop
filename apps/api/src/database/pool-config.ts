import type { Env } from '../config/env.js';

interface PoolConfig {
  connectionString: string;
  ssl?: { ca: string; rejectUnauthorized: boolean };
}

/**
 * Connection settings for the PostgreSQL pool.
 *
 * Managed databases (DigitalOcean) sign their certificate with a private CA and put
 * `sslmode=require` in the URL. The pg driver lets a URL's `sslmode` override the `ssl`
 * option, so when a CA is supplied the parameter is dropped and TLS is configured explicitly
 * with full certificate verification.
 */
export function buildPoolConfig(env: Pick<Env, 'DATABASE_URL' | 'DATABASE_CA_CERT'>): PoolConfig {
  if (!env.DATABASE_CA_CERT) {
    return { connectionString: env.DATABASE_URL };
  }
  const url = new URL(env.DATABASE_URL);
  url.searchParams.delete('sslmode');
  return {
    connectionString: url.toString(),
    ssl: { ca: env.DATABASE_CA_CERT, rejectUnauthorized: true },
  };
}
