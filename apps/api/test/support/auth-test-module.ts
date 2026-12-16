import { Global, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ENV, type Env } from '../../src/config/env.js';
import { PrismaService } from '../../src/database/prisma.service.js';
import { AuthModule } from '../../src/modules/auth/auth.module.js';
import { SMS_SENDER, type SmsSender } from '../../src/modules/auth/sms/sms-sender.js';
import { UsersModule } from '../../src/modules/users/users.module.js';
import { FakePrisma } from './fake-prisma.js';

export const testEnv: Env = {
  NODE_ENV: 'test',
  PORT: 4000,
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  DATABASE_CA_CERT: undefined,
  CORS_ORIGINS: [],
  AUTH_SECRET: 'test-secret-that-is-at-least-32-characters',
  ACCESS_TOKEN_TTL_SECONDS: 900,
  REFRESH_TOKEN_TTL_DAYS: 30,
  OTP_TTL_SECONDS: 300,
  OTP_MAX_ATTEMPTS: 3,
  OTP_RATE_WINDOW_SECONDS: 600,
  OTP_REQUESTS_PER_PHONE: 3,
  OTP_REQUESTS_PER_IP: 5,
  TRUST_PROXY: false,
  SMS_PROVIDER: 'console',
  TWILIO_ACCOUNT_SID: undefined,
  TWILIO_AUTH_TOKEN: undefined,
  TWILIO_FROM_NUMBER: undefined,
  TWILIO_VERIFY_SERVICE_SID: undefined,
};

/** Records messages instead of sending them, so a test can read the code a user would get. */
export class RecordingSmsSender implements SmsSender {
  readonly sent: { to: string; body: string }[] = [];
  failNext = false;

  send(to: string, body: string): Promise<void> {
    if (this.failNext) {
      this.failNext = false;
      return Promise.reject(new Error('provider down'));
    }
    this.sent.push({ to, body });
    return Promise.resolve();
  }

  /** The six-digit code in the latest message. */
  lastCode(): string {
    const code = /\b(\d{6})\b/.exec(this.sent.at(-1)?.body ?? '')?.[1];
    if (!code) throw new Error('No code was sent');
    return code;
  }
}

/** The auth module wired to an in-memory database and a recording SMS sender. */
export async function createAuthTestModule(env: Partial<Env> = {}) {
  const prisma = new FakePrisma();
  const sms = new RecordingSmsSender();

  @Global()
  @Module({
    providers: [
      { provide: ENV, useValue: { ...testEnv, ...env } },
      { provide: PrismaService, useValue: prisma },
    ],
    exports: [ENV, PrismaService],
  })
  class TestInfrastructureModule {}

  const module = await Test.createTestingModule({
    imports: [TestInfrastructureModule, AuthModule, UsersModule],
  })
    .overrideProvider(SMS_SENDER)
    .useValue(sms)
    .compile();

  return { module, prisma, sms };
}
