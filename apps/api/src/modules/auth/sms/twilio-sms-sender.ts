import type { SmsSender } from './sms-sender.js';

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  fromNumber: string;
}

/**
 * STUB: not implemented. No Twilio account has been set up yet, so nothing here talks to
 * Twilio. To finish it, POST to
 * `https://api.twilio.com/2010-04-01/Accounts/{accountSid}/Messages.json` with basic auth
 * (`accountSid:authToken`) and the form fields `To`, `From` and `Body`, treat any non-2xx
 * response as a failure, and add tests with a fake `fetch`. Never log `body`: it holds the code.
 */
export class TwilioSmsSender implements SmsSender {
  constructor(private readonly config: TwilioConfig) {}

  send(to: string): Promise<void> {
    return Promise.reject(
      new Error(
        `TwilioSmsSender is a stub and cannot send to ${to} from ${this.config.fromNumber}. Implement it before using SMS_PROVIDER=twilio.`,
      ),
    );
  }
}
