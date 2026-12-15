import { beforeEach, describe, expect, it } from 'vitest';
import { createAuthTestModule, testEnv } from '../../../../test/support/auth-test-module.js';
import type { FakePrisma } from '../../../../test/support/fake-prisma.js';
import { OtpChallengeService } from './otp-challenge.service.js';

const phone = '+447700900123';
const now = new Date('2026-01-01T12:00:00Z');
const after = (seconds: number) => new Date(now.getTime() + seconds * 1000);

describe('OtpChallengeService', () => {
  let service: OtpChallengeService;
  let prisma: FakePrisma;

  beforeEach(async () => {
    const setup = await createAuthTestModule();
    service = setup.module.get(OtpChallengeService);
    prisma = setup.prisma;
  });

  it('stores a hash of the code, never the code', async () => {
    const code = await service.issue(phone, '1.1.1.1', now);
    const [row] = prisma.otpChallenge.rows;
    expect(JSON.stringify(row)).not.toContain(code);
    expect(row?.['codeHash']).toMatch(/^[0-9a-f]{64}$/);
  });

  it('accepts the right code once', async () => {
    const code = await service.issue(phone, '1.1.1.1', now);
    await expect(service.verify(phone, code, after(10))).resolves.toBe(true);
    await expect(service.verify(phone, code, after(11))).resolves.toBe(false);
  });

  it('rejects a wrong code and a code for another number', async () => {
    const code = await service.issue(phone, '1.1.1.1', now);
    const wrong = code === '000000' ? '000001' : '000000';
    await expect(service.verify(phone, wrong, after(1))).resolves.toBe(false);
    await expect(service.verify('+447700900999', code, after(1))).resolves.toBe(false);
  });

  it('rejects an expired code', async () => {
    const code = await service.issue(phone, '1.1.1.1', now);
    await expect(service.verify(phone, code, after(testEnv.OTP_TTL_SECONDS + 1))).resolves.toBe(
      false,
    );
  });

  it('locks after the maximum number of attempts, even for the right code', async () => {
    const code = await service.issue(phone, '1.1.1.1', now);
    const wrong = code === '000000' ? '000001' : '000000';
    for (let i = 0; i < testEnv.OTP_MAX_ATTEMPTS; i += 1) {
      await expect(service.verify(phone, wrong, after(1))).resolves.toBe(false);
    }
    await expect(service.verify(phone, code, after(2))).resolves.toBe(false);
  });

  it('invalidates the earlier code when a new one is issued', async () => {
    const first = await service.issue(phone, '1.1.1.1', now);
    const second = await service.issue(phone, '1.1.1.1', after(5));
    if (first !== second) {
      await expect(service.verify(phone, first, after(6))).resolves.toBe(false);
    }
    await expect(service.verify(phone, second, after(7))).resolves.toBe(true);
  });

  it('refuses everything after a challenge is discarded', async () => {
    const code = await service.issue(phone, '1.1.1.1', now);
    await service.discard(phone, after(1));
    await expect(service.verify(phone, code, after(2))).resolves.toBe(false);
  });
});
