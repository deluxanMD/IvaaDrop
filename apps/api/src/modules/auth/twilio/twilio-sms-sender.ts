import type { SmsSender } from '../sms/sms-sender.js';
import { TwilioClient, type TwilioCredentials } from './twilio-client.js';

export interface TwilioConfig extends TwilioCredentials {
  fromNumber: string;
}

/** Sends texts through Twilio's Messages API from a number the account owns. */
export class TwilioSmsSender implements SmsSender {
  private readonly client: TwilioClient;

  constructor(private readonly config: TwilioConfig) {
    this.client = new TwilioClient(config);
  }

  async send(to: string, body: string): Promise<void> {
    const { accountSid, fromNumber } = this.config;
    const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`;
    const response = await this.client.post(url, { To: to, From: fromNumber, Body: body });
    if (!response.ok) await this.client.fail(response);
  }
}
