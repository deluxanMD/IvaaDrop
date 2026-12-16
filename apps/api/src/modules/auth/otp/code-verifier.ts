/** Injection token for the configured `CodeVerifier`. */
export const CODE_VERIFIER = Symbol('CODE_VERIFIER');

/** Sends a one-time code to a phone number and later checks the code a user types back. */
export interface CodeVerifier {
  /** Sends a code. Throws if it could not be sent. */
  send(phone: string, requestIp: string): Promise<{ expiresInSeconds: number }>;
  /** True only for a correct, unexpired, unused code. Gives no hint about why one is refused. */
  check(phone: string, code: string): Promise<boolean>;
}
