import {
  refreshRequestSchema,
  requestOtpRequestSchema,
  verifyOtpRequestSchema,
  type AuthSession,
  type RefreshRequest,
  type RequestOtpRequest,
  type RequestOtpResponse,
  type VerifyOtpRequest,
} from '@ivaadrop/contracts';
import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('request-otp')
  @HttpCode(200)
  requestOtp(
    @Body(new ZodValidationPipe(requestOtpRequestSchema)) body: RequestOtpRequest,
    @Req() request: Request,
  ): Promise<RequestOtpResponse> {
    return this.auth.requestOtp(body, request.ip ?? 'unknown');
  }

  @Post('verify-otp')
  @HttpCode(200)
  verifyOtp(
    @Body(new ZodValidationPipe(verifyOtpRequestSchema)) body: VerifyOtpRequest,
  ): Promise<AuthSession> {
    return this.auth.verifyOtp(body);
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(
    @Body(new ZodValidationPipe(refreshRequestSchema)) body: RefreshRequest,
  ): Promise<AuthSession> {
    return this.auth.refresh(body);
  }
}
