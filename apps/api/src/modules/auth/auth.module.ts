import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { OtpChallengeService } from './otp/otp-challenge.service.js';
import { OtpRateLimiter } from './otp/otp-rate-limiter.service.js';
import { smsSenderProvider } from './sms/sms-sender.provider.js';
import { TokenService } from './token.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, OtpChallengeService, OtpRateLimiter, TokenService, smsSenderProvider],
  exports: [TokenService],
})
export class AuthModule {}
