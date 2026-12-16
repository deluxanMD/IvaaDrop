import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

const base = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  AUTH_SECRET: 'a-secret-that-is-at-least-32-characters',
};

describe('loadEnv', () => {
  it('applies defaults', () => {
    expect(loadEnv(base)).toEqual({
      NODE_ENV: 'development',
      PORT: 4000,
      DATABASE_URL: base.DATABASE_URL,
      DATABASE_CA_CERT: undefined,
      CORS_ORIGINS: [],
      AUTH_SECRET: base.AUTH_SECRET,
      ACCESS_TOKEN_TTL_SECONDS: 900,
      REFRESH_TOKEN_TTL_DAYS: 30,
      OTP_TTL_SECONDS: 300,
      OTP_MAX_ATTEMPTS: 5,
      OTP_RATE_WINDOW_SECONDS: 600,
      OTP_REQUESTS_PER_PHONE: 3,
      OTP_REQUESTS_PER_IP: 10,
      TRUST_PROXY: false,
      SMS_PROVIDER: 'console',
      TWILIO_ACCOUNT_SID: undefined,
      TWILIO_AUTH_TOKEN: undefined,
      TWILIO_FROM_NUMBER: undefined,
      TWILIO_VERIFY_SERVICE_SID: undefined,
    });
  });

  it('rejects a missing or malformed database URL', () => {
    expect(() => loadEnv({ AUTH_SECRET: base.AUTH_SECRET })).toThrow();
    expect(() => loadEnv({ ...base, DATABASE_URL: 'not a url' })).toThrow();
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

  it('requires an auth secret of at least 32 characters', () => {
    expect(() => loadEnv({ DATABASE_URL: base.DATABASE_URL })).toThrow();
    expect(() => loadEnv({ ...base, AUTH_SECRET: 'too-short' })).toThrow();
  });

  it('refuses the console SMS sender in production', () => {
    expect(() => loadEnv({ ...base, NODE_ENV: 'production' })).toThrow(/console sender/);
  });

  it('requires a Verify service when Twilio Verify is selected', () => {
    const verify = { ...base, SMS_PROVIDER: 'twilio-verify' };
    expect(() => loadEnv(verify)).toThrow(/TWILIO_VERIFY_SERVICE_SID/);
    expect(() => loadEnv({ ...verify, TWILIO_ACCOUNT_SID: 'AC1', TWILIO_AUTH_TOKEN: 't' })).toThrow(
      /TWILIO_VERIFY_SERVICE_SID/,
    );
    expect(
      loadEnv({
        ...verify,
        NODE_ENV: 'production',
        TWILIO_ACCOUNT_SID: 'AC1',
        TWILIO_AUTH_TOKEN: 't',
        TWILIO_VERIFY_SERVICE_SID: 'VA1',
      }).SMS_PROVIDER,
    ).toBe('twilio-verify');
  });

  it('requires Twilio credentials when Twilio is selected', () => {
    const twilio = { ...base, NODE_ENV: 'production', SMS_PROVIDER: 'twilio' };
    expect(() => loadEnv(twilio)).toThrow(/TWILIO_ACCOUNT_SID/);
    expect(
      loadEnv({
        ...twilio,
        TWILIO_ACCOUNT_SID: 'AC1',
        TWILIO_AUTH_TOKEN: 'token',
        TWILIO_FROM_NUMBER: '+447700900000',
      }).SMS_PROVIDER,
    ).toBe('twilio');
  });
});
