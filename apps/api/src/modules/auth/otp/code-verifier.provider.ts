import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env.js';
import { SMS_SENDER, type SmsSender } from '../sms/sms-sender.js';
import { TwilioVerifyCodeVerifier } from '../twilio/twilio-verify-code-verifier.js';
import { CODE_VERIFIER, type CodeVerifier } from './code-verifier.js';
import { LocalCodeVerifier } from './local-code-verifier.js';
import { OtpChallengeService } from './otp-challenge.service.js';

export function createCodeVerifier(
  env: Env,
  challenges: OtpChallengeService,
  sms: SmsSender,
): CodeVerifier {
  if (env.SMS_PROVIDER === 'twilio-verify') {
    return new TwilioVerifyCodeVerifier(
      {
        accountSid: env.TWILIO_ACCOUNT_SID ?? '',
        authToken: env.TWILIO_AUTH_TOKEN ?? '',
        serviceSid: env.TWILIO_VERIFY_SERVICE_SID ?? '',
      },
      challenges,
    );
  }
  return new LocalCodeVerifier(challenges, sms, env.OTP_TTL_SECONDS);
}

export const codeVerifierProvider: Provider = {
  provide: CODE_VERIFIER,
  inject: [ENV, OtpChallengeService, SMS_SENDER],
  useFactory: createCodeVerifier,
};
