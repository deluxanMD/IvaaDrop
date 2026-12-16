import { Logger } from '@nestjs/common';
import { z } from 'zod';

export interface TwilioCredentials {
  accountSid: string;
  authToken: string;
  /** Replaceable in tests. Defaults to the global `fetch`. */
  fetch?: typeof fetch;
  /** Milliseconds to wait for Twilio before giving up. */
  timeoutMs?: number;
}

const defaultTimeoutMs = 10_000;

const twilioErrorSchema = z.object({ code: z.number(), message: z.string() });

/**
 * Posts a form to a Twilio REST endpoint with basic auth. It never logs the form, which can hold
 * a one-time code, and never puts the auth token in an error.
 */
export class TwilioClient {
  private readonly logger = new Logger('Twilio');
  private readonly request: typeof fetch;

  constructor(private readonly credentials: TwilioCredentials) {
    this.request = credentials.fetch ?? fetch;
  }

  /** Returns the response so the caller can read its status; throws if Twilio is unreachable. */
  async post(url: string, form: Record<string, string>): Promise<Response> {
    const { accountSid, authToken, timeoutMs = defaultTimeoutMs } = this.credentials;
    const basic = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    try {
      return await this.request(url, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(form),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.name : 'unknown error';
      this.logger.error(`Twilio request failed: ${reason}`);
      throw new Error(`Twilio request failed: ${reason}`);
    }
  }

  /** Logs and throws for a non-2xx response. Twilio's error code and message are safe to show. */
  async fail(response: Response): Promise<never> {
    const detail = await readErrorDetail(response);
    const message = `Twilio rejected the request: HTTP ${response.status}${detail}`;
    this.logger.error(message);
    throw new Error(message);
  }
}

async function readErrorDetail(response: Response): Promise<string> {
  try {
    const parsed = twilioErrorSchema.safeParse(await response.json());
    if (parsed.success) {
      return ` (code ${parsed.data.code}: ${parsed.data.message})`;
    }
  } catch {
    // Not JSON: report the status alone.
  }
  return '';
}
