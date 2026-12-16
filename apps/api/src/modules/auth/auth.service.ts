import type {
  AuthSession,
  CountryCode,
  RefreshRequest,
  RequestOtpRequest,
  RequestOtpResponse,
  VerifyOtpRequest,
} from '@ivaadrop/contracts';
import { phoneCountries, toE164 } from '@ivaadrop/utils';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { CODE_VERIFIER, type CodeVerifier } from './otp/code-verifier.js';
import { OtpRateLimiter } from './otp/otp-rate-limiter.service.js';
import { toAuthUser } from './to-auth-user.js';
import { TokenService } from './token.service.js';

/** Phone sign-in: request a code, verify it, and refresh the session. */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly rateLimiter: OtpRateLimiter,
    private readonly tokens: TokenService,
    @Inject(CODE_VERIFIER) private readonly codes: CodeVerifier,
  ) {}

  async requestOtp(
    { phone: input, country }: RequestOtpRequest,
    ip: string,
  ): Promise<RequestOtpResponse> {
    const phone = this.normalisePhone(country, input);
    await this.rateLimiter.assertWithinLimits(phone, ip);

    let expiresInSeconds: number;
    try {
      ({ expiresInSeconds } = await this.codes.send(phone, ip));
    } catch (error) {
      this.logger.error(
        `Could not send a code: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new ServiceUnavailableException('Could not send the code. Try again shortly.');
    }
    // The same response whether or not the number has an account, so it cannot be probed.
    return { phone, expiresInSeconds };
  }

  async verifyOtp({ phone: input, country, code }: VerifyOtpRequest): Promise<AuthSession> {
    const phone = this.normalisePhone(country, input);
    if (!(await this.codes.check(phone, code))) {
      throw new UnauthorizedException('Invalid or expired code');
    }
    const user = await this.prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });
    return this.tokens.issueSession(toAuthUser(user));
  }

  refresh({ refreshToken }: RefreshRequest): Promise<AuthSession> {
    return this.tokens.refresh(refreshToken);
  }

  private normalisePhone(country: CountryCode, input: string): string {
    const phone = toE164(country, input);
    if (!phone) {
      throw new BadRequestException(
        `Enter a valid ${phoneCountries[country].adjective} mobile number`,
      );
    }
    return phone;
  }
}
