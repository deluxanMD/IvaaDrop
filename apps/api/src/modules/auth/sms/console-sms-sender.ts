import { Logger } from '@nestjs/common';
import type { SmsSender } from './sms-sender.js';

/**
 * Development and test sender: writes the message to the log instead of sending it.
 * It prints one-time codes in plain text, so `loadEnv` rejects it in production.
 */
export class ConsoleSmsSender implements SmsSender {
  private readonly logger = new Logger('ConsoleSmsSender');

  send(to: string, body: string): Promise<void> {
    this.logger.log(`SMS to ${to}: ${body}`);
    return Promise.resolve();
  }
}
