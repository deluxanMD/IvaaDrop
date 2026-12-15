import { otpCodeLength } from '@ivaadrop/contracts';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

/** A uniformly random numeric code, zero padded. */
export function generateOtpCode(): string {
  return randomInt(0, 10 ** otpCodeLength)
    .toString()
    .padStart(otpCodeLength, '0');
}

/**
 * Keyed hash of a code. Six digits are trivial to brute force from an unkeyed hash, so the
 * server secret and the challenge id are mixed in; the database alone cannot reveal a code.
 */
export function hashOtpCode(secret: string, challengeId: string, code: string): string {
  return createHmac('sha256', secret).update(`otp:${challengeId}:${code}`).digest('hex');
}

/** Constant-time comparison of two hex digests. */
export function hashesMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(actual, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
