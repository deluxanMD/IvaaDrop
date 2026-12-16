import { Logger } from '@nestjs/common';
import type { SmsSender } from '../sms/sms-sender.js';
import type { CodeVerifier } from './code-verifier.js';
import type { OtpChallengeService } from './otp-challenge.service.js';

/**
 * Generates codes ourselves, stores only a keyed hash and delivers them through an `SmsSender`
 * (the console in development, or Twilio's Messages API from an owned number).
 */
export class LocalCodeVerifier implements CodeVerifier {
  private readonly logger = new Logger('LocalCodeVerifier');

  constructor(
    private readonly challenges: OtpChallengeService,
    private readonly sms: SmsSender,
    private readonly ttlSeconds: number,
  ) {}

  async send(phone: string, requestIp: string): Promise<{ expiresInSeconds: number }> {
    const code = await this.challenges.issue(phone, requestIp);
    try {
      await this.sms.send(
        phone,
        `Your Ivaa Drop code is ${code}. It expires in ${this.minutes()}.`,
      );
    } catch (error) {
      await this.challenges.discard(phone);
      throw error;
    }
    return { expiresInSeconds: this.ttlSeconds };
  }

  check(phone: string, code: string): Promise<boolean> {
    return this.challenges.verify(phone, code);
  }

  private minutes(): string {
    const minutes = Math.max(1, Math.round(this.ttlSeconds / 60));
    return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }
}
