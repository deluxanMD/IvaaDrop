import type {
  AuthSession,
  RefreshRequest,
  RequestOtpRequest,
  RequestOtpResponse,
  VerifyOtpRequest,
} from '@ivaadrop/contracts';
import { toUkE164 } from '@ivaadrop/utils';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ENV, type Env } from '../../config/env.js';
import { PrismaService } from '../../database/prisma.service.js';
import { OtpChallengeService } from './otp/otp-challenge.service.js';
import { OtpRateLimiter } from './otp/otp-rate-limiter.service.js';
import { SMS_SENDER, type SmsSender } from './sms/sms-sender.js';
import { TokenService } from './token.service.js';

/** Phone sign-in: request a code, verify it, and refresh the session. */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly challenges: OtpChallengeService,
    private readonly rateLimiter: OtpRateLimiter,
    private readonly tokens: TokenService,
    @Inject(SMS_SENDER) private readonly sms: SmsSender,
    @Inject(ENV) private readonly env: Pick<Env, 'OTP_TTL_SECONDS'>,
  ) {}

  async requestOtp({ phone: input }: RequestOtpRequest, ip: string): Promise<RequestOtpResponse> {
    const phone = this.normalisePhone(input);
    await this.rateLimiter.assertWithinLimits(phone, ip);

    const code = await this.challenges.issue(phone, ip);
    try {
      await this.sms.send(
        phone,
        `Your Ivaa Drop code is ${code}. It expires in ${this.minutes()}.`,
      );
    } catch (error) {
      await this.challenges.discard(phone);
      this.logger.error(
        `Could not send a code: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new ServiceUnavailableException('Could not send the code. Try again shortly.');
    }
    // The same response whether or not the number has an account, so it cannot be probed.
    return { phone, expiresInSeconds: this.env.OTP_TTL_SECONDS };
  }

  async verifyOtp({ phone: input, code }: VerifyOtpRequest): Promise<AuthSession> {
    const phone = this.normalisePhone(input);
    if (!(await this.challenges.verify(phone, code))) {
      throw new UnauthorizedException('Invalid or expired code');
    }
    const user = await this.prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });
    return this.tokens.issueSession({ id: user.id, phone: user.phone });
  }

  refresh({ refreshToken }: RefreshRequest): Promise<AuthSession> {
    return this.tokens.refresh(refreshToken);
  }

  private normalisePhone(input: string): string {
    const phone = toUkE164(input);
    if (!phone) throw new BadRequestException('Enter a UK mobile number');
    return phone;
  }

  private minutes(): string {
    const minutes = Math.max(1, Math.round(this.env.OTP_TTL_SECONDS / 60));
    return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }
}
