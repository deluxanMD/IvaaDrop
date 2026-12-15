import { HttpStatus } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { createAuthTestModule, testEnv } from '../../../../test/support/auth-test-module.js';
import { OtpChallengeService } from './otp-challenge.service.js';
import { OtpRateLimiter } from './otp-rate-limiter.service.js';

const now = new Date('2026-01-01T12:00:00Z');
const after = (seconds: number) => new Date(now.getTime() + seconds * 1000);

describe('OtpRateLimiter', () => {
  let challenges: OtpChallengeService;
  let limiter: OtpRateLimiter;

  beforeEach(async () => {
    const { module } = await createAuthTestModule();
    challenges = module.get(OtpChallengeService);
    limiter = module.get(OtpRateLimiter);
  });

  it('allows requests under the limit', async () => {
    await challenges.issue('+447700900001', '1.1.1.1', now);
    await expect(
      limiter.assertWithinLimits('+447700900001', '1.1.1.1', now),
    ).resolves.toBeUndefined();
  });

  it('limits requests per phone number', async () => {
    for (let i = 0; i < testEnv.OTP_REQUESTS_PER_PHONE; i += 1) {
      await challenges.issue('+447700900001', `10.0.0.${i}`, now);
    }
    await expect(
      limiter.assertWithinLimits('+447700900001', '10.9.9.9', now),
    ).rejects.toMatchObject({ status: HttpStatus.TOO_MANY_REQUESTS });
    await expect(
      limiter.assertWithinLimits('+447700900002', '10.9.9.9', now),
    ).resolves.toBeUndefined();
  });

  it('limits requests per IP address across phone numbers', async () => {
    for (let i = 0; i < testEnv.OTP_REQUESTS_PER_IP; i += 1) {
      await challenges.issue(`+44770090010${i}`, '2.2.2.2', now);
    }
    await expect(limiter.assertWithinLimits('+447700900200', '2.2.2.2', now)).rejects.toMatchObject(
      {
        status: HttpStatus.TOO_MANY_REQUESTS,
      },
    );
    await expect(
      limiter.assertWithinLimits('+447700900200', '3.3.3.3', now),
    ).resolves.toBeUndefined();
  });

  it('lets requests through again once the window has passed', async () => {
    for (let i = 0; i < testEnv.OTP_REQUESTS_PER_PHONE; i += 1) {
      await challenges.issue('+447700900001', '1.1.1.1', now);
    }
    await expect(
      limiter.assertWithinLimits(
        '+447700900001',
        '1.1.1.1',
        after(testEnv.OTP_RATE_WINDOW_SECONDS + 1),
      ),
    ).resolves.toBeUndefined();
  });
});
