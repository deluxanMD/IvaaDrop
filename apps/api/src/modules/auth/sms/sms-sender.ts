/** Injection token for the configured `SmsSender`. */
export const SMS_SENDER = Symbol('SMS_SENDER');

/** Delivers a text message. Implementations must not log or store message bodies in production. */
export interface SmsSender {
  send(to: string, body: string): Promise<void>;
}
