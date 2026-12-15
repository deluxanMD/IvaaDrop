import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env.js';
import { PrismaService } from '../../../database/prisma.service.js';

type RateLimitEnv = Pick<
  Env,
  'OTP_RATE_WINDOW_SECONDS' | 'OTP_REQUESTS_PER_PHONE' | 'OTP_REQUESTS_PER_IP'
>;

/**
 * Limits how many codes can be requested per phone number and per IP address. It counts the
 * challenge rows already in the database, so the limit holds across API instances and restarts.
 */
@Injectable()
export class OtpRateLimiter {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(ENV) private readonly env: RateLimitEnv,
  ) {}

  /** Throws 429 when the phone number or the address has asked for too many codes. */
  async assertWithinLimits(phone: string, ip: string, now = new Date()): Promise<void> {
    const since = new Date(now.getTime() - this.env.OTP_RATE_WINDOW_SECONDS * 1000);
    const [byPhone, byIp] = await Promise.all([
      this.prisma.otpChallenge.count({ where: { phone, createdAt: { gte: since } } }),
      this.prisma.otpChallenge.count({ where: { requestIp: ip, createdAt: { gte: since } } }),
    ]);
    if (byPhone >= this.env.OTP_REQUESTS_PER_PHONE || byIp >= this.env.OTP_REQUESTS_PER_IP) {
      throw new HttpException(
        'Too many code requests. Try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }
}
