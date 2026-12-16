import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env.js';
import { ConsoleSmsSender } from './console-sms-sender.js';
import { SMS_SENDER, type SmsSender } from './sms-sender.js';
import { TwilioSmsSender } from '../twilio/twilio-sms-sender.js';

/** Not used when `SMS_PROVIDER=twilio-verify`: Twilio sends the text itself. */
export function createSmsSender(env: Env): SmsSender {
  if (env.SMS_PROVIDER === 'twilio') {
    return new TwilioSmsSender({
      accountSid: env.TWILIO_ACCOUNT_SID ?? '',
      authToken: env.TWILIO_AUTH_TOKEN ?? '',
      fromNumber: env.TWILIO_FROM_NUMBER ?? '',
    });
  }
  return new ConsoleSmsSender();
}

export const smsSenderProvider: Provider = {
  provide: SMS_SENDER,
  inject: [ENV],
  useFactory: createSmsSender,
};
