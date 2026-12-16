import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ENV, type Env } from '../../../config/env.js';
import { PrismaService } from '../../../database/prisma.service.js';
import { generateOtpCode, hashOtpCode, hashesMatch } from './otp-code.js';

type ChallengeEnv = Pick<Env, 'AUTH_SECRET' | 'OTP_TTL_SECONDS' | 'OTP_MAX_ATTEMPTS'>;

/** Creates and checks one-time codes. Only a keyed hash of a code is ever stored. */
@Injectable()
export class OtpChallengeService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(ENV) private readonly env: ChallengeEnv,
  ) {}

  /** Closes any open challenge for the phone and opens a new one. Returns the code to send. */
  async issue(phone: string, requestIp: string, now = new Date()): Promise<string> {
    const code = generateOtpCode();
    const id = randomUUID();
    await this.prisma.otpChallenge.updateMany({
      where: { phone, consumedAt: null },
      data: { consumedAt: now },
    });
    await this.prisma.otpChallenge.create({
      data: {
        id,
        phone,
        requestIp,
        createdAt: now,
        codeHash: hashOtpCode(this.env.AUTH_SECRET, id, code),
        expiresAt: new Date(now.getTime() + this.env.OTP_TTL_SECONDS * 1000),
      },
    });
    return code;
  }

  /**
   * Counts a code request for the rate limiter when an outside service holds the code (Twilio
   * Verify). The row is already closed and has no usable hash, so `verify` never matches it.
   */
  async recordRequest(phone: string, requestIp: string, now = new Date()): Promise<void> {
    await this.prisma.otpChallenge.create({
      data: {
        phone,
        requestIp,
        createdAt: now,
        codeHash: '',
        consumedAt: now,
        expiresAt: now,
      },
    });
  }

  /** Closes the phone's open challenge, for example when the code could not be delivered. */
  async discard(phone: string, now = new Date()): Promise<void> {
    await this.prisma.otpChallenge.updateMany({
      where: { phone, consumedAt: null },
      data: { consumedAt: now },
    });
  }

  /**
   * Checks a code against the phone's open challenge. Every check counts as an attempt, a
   * challenge locks after `OTP_MAX_ATTEMPTS`, and a correct code can be used only once.
   * The caller gets no hint about why a code was refused.
   */
  async verify(phone: string, code: string, now = new Date()): Promise<boolean> {
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge) return false;

    // Counting the attempt before comparing keeps parallel guesses within the limit.
    const attempt = await this.prisma.otpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null, attempts: { lt: this.env.OTP_MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (attempt.count === 0) return false;

    if (!hashesMatch(challenge.codeHash, hashOtpCode(this.env.AUTH_SECRET, challenge.id, code))) {
      return false;
    }

    // Only one of several concurrent correct submissions can win this update.
    const consumed = await this.prisma.otpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: now },
    });
    return consumed.count === 1;
  }
}
