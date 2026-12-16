import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAuthTestModule } from '../../../../test/support/auth-test-module.js';
import type { FakePrisma } from '../../../../test/support/fake-prisma.js';
import { OtpChallengeService } from '../otp/otp-challenge.service.js';
import { TwilioVerifyCodeVerifier } from './twilio-verify-code-verifier.js';

const phone = '+94771234567';
const credentials = { accountSid: 'ACtest', authToken: 'secret-token', serviceSid: 'VAtest' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

describe('TwilioVerifyCodeVerifier', () => {
  let challenges: OtpChallengeService;
  let prisma: FakePrisma;

  beforeEach(async () => {
    const setup = await createAuthTestModule();
    challenges = setup.module.get(OtpChallengeService);
    prisma = setup.prisma;
  });

  function verifierWith(response: Response | Error) {
    const fetchMock = vi.fn<typeof fetch>(() =>
      response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
    );
    return {
      fetchMock,
      verifier: new TwilioVerifyCodeVerifier({ ...credentials, fetch: fetchMock }, challenges),
    };
  }

  it('asks Verify to text the number and counts the request for the rate limiter', async () => {
    const { fetchMock, verifier } = verifierWith(json({ status: 'pending' }, 201));

    await expect(verifier.send(phone, '1.1.1.1')).resolves.toEqual({ expiresInSeconds: 600 });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://verify.twilio.com/v2/Services/VAtest/Verifications');
    expect(init?.headers).toMatchObject({
      Authorization: `Basic ${Buffer.from('ACtest:secret-token').toString('base64')}`,
    });
    expect(init?.body).toBeInstanceOf(URLSearchParams);
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({
      To: phone,
      Channel: 'sms',
    });
    expect(prisma.otpChallenge.rows).toHaveLength(1);
    expect(prisma.otpChallenge.rows[0]).toMatchObject({ phone, requestIp: '1.1.1.1' });
  });

  it('fails without counting a request when Verify rejects it', async () => {
    const { verifier } = verifierWith(
      json({ code: 60203, message: 'Max send attempts reached' }, 429),
    );

    await expect(verifier.send(phone, '1.1.1.1')).rejects.toThrow(/HTTP 429.*60203/);
    expect(prisma.otpChallenge.rows).toHaveLength(0);
  });

  it('accepts an approved check and posts the code to VerificationCheck', async () => {
    const { fetchMock, verifier } = verifierWith(json({ status: 'approved' }));

    await expect(verifier.check(phone, '123456')).resolves.toBe(true);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://verify.twilio.com/v2/Services/VAtest/VerificationCheck');
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({
      To: phone,
      Code: '123456',
    });
  });

  it('refuses a wrong code, an unknown verification and too many guesses alike', async () => {
    await expect(
      verifierWith(json({ status: 'pending' })).verifier.check(phone, '1'),
    ).resolves.toBe(false);
    await expect(verifierWith(json({}, 404)).verifier.check(phone, '1')).resolves.toBe(false);
    await expect(verifierWith(json({}, 429)).verifier.check(phone, '1')).resolves.toBe(false);
  });

  it('fails when Verify is unavailable', async () => {
    await expect(verifierWith(json({}, 503)).verifier.check(phone, '1')).rejects.toThrow(
      /HTTP 503/,
    );
    await expect(verifierWith(new TypeError('down')).verifier.check(phone, '1')).rejects.toThrow(
      /Twilio request failed/,
    );
  });
});
