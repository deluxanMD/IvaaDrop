import { z } from 'zod';
import type { CodeVerifier } from '../otp/code-verifier.js';
import type { OtpChallengeService } from '../otp/otp-challenge.service.js';
import { TwilioClient, type TwilioCredentials } from './twilio-client.js';

export interface TwilioVerifyConfig extends TwilioCredentials {
  serviceSid: string;
}

/** Twilio Verify keeps a code valid for ten minutes and this cannot be changed per request. */
const verifyTtlSeconds = 10 * 60;

const checkSchema = z.object({ status: z.string() });

/**
 * Sends and checks codes with Twilio Verify, which generates the code, picks a compliant sender
 * for the destination country and limits wrong guesses itself. We store no code or hash here.
 */
export class TwilioVerifyCodeVerifier implements CodeVerifier {
  private readonly client: TwilioClient;
  private readonly base: string;

  constructor(
    config: TwilioVerifyConfig,
    private readonly challenges: OtpChallengeService,
  ) {
    this.client = new TwilioClient(config);
    this.base = `https://verify.twilio.com/v2/Services/${encodeURIComponent(config.serviceSid)}`;
  }

  async send(phone: string, requestIp: string): Promise<{ expiresInSeconds: number }> {
    const response = await this.client.post(`${this.base}/Verifications`, {
      To: phone,
      Channel: 'sms',
    });
    if (!response.ok) await this.client.fail(response);
    // Verify holds the code, but the rate limiter still needs a row per request.
    await this.challenges.recordRequest(phone, requestIp);
    return { expiresInSeconds: verifyTtlSeconds };
  }

  async check(phone: string, code: string): Promise<boolean> {
    const response = await this.client.post(`${this.base}/VerificationCheck`, {
      To: phone,
      Code: code,
    });
    // 404: no open verification (expired, already approved or never requested).
    // 429: too many wrong guesses. Both look the same as a wrong code to the caller.
    if (response.status === 404 || response.status === 429) return false;
    if (!response.ok) await this.client.fail(response);
    const parsed = checkSchema.safeParse(await response.json());
    return parsed.success && parsed.data.status === 'approved';
  }
}
