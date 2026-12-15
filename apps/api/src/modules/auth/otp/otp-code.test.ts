import { describe, expect, it } from 'vitest';
import { generateOtpCode, hashOtpCode, hashesMatch } from './otp-code.js';

describe('generateOtpCode', () => {
  it('returns six digits, keeping leading zeros', () => {
    for (let i = 0; i < 200; i += 1) expect(generateOtpCode()).toMatch(/^\d{6}$/);
  });
});

describe('hashOtpCode', () => {
  const secret = 'a-secret-that-is-long-enough-for-tests';

  it('never contains the code', () => {
    expect(hashOtpCode(secret, 'challenge', '123456')).not.toContain('123456');
  });

  it('depends on the secret, the challenge and the code', () => {
    const base = hashOtpCode(secret, 'challenge', '123456');
    expect(hashOtpCode(secret, 'challenge', '123456')).toBe(base);
    expect(hashOtpCode('another-secret-that-is-long-enough!!', 'challenge', '123456')).not.toBe(
      base,
    );
    expect(hashOtpCode(secret, 'other', '123456')).not.toBe(base);
    expect(hashOtpCode(secret, 'challenge', '654321')).not.toBe(base);
  });
});

describe('hashesMatch', () => {
  it('compares digests, including ones of different length', () => {
    expect(hashesMatch('abcd', 'abcd')).toBe(true);
    expect(hashesMatch('abcd', 'abce')).toBe(false);
    expect(hashesMatch('abcd', 'ab')).toBe(false);
  });
});
