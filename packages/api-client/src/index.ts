import {
  authSessionSchema,
  authUserSchema,
  healthSchema,
  requestOtpResponseSchema,
  type AuthSession,
  type AuthUser,
  type Health,
  type RefreshRequest,
  type RequestOtpRequest,
  type RequestOtpResponse,
  type UserProfile,
  type VerifyOtpRequest,
} from '@ivaadrop/contracts';
import type { z } from 'zod';

export interface ApiClientOptions {
  baseUrl: string;
  fetch?: typeof fetch;
}

/** A non-2xx response. `status` lets callers tell a wrong code (401) from a rate limit (429). */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

interface SendOptions {
  method?: 'POST' | 'PUT';
  body?: unknown;
  accessToken?: string;
}

export function createApiClient({ baseUrl, fetch: request = fetch }: ApiClientOptions) {
  async function send<T extends z.ZodType>(
    path: string,
    schema: T,
    { method = 'POST', body, accessToken }: SendOptions = {},
  ): Promise<z.infer<T>> {
    const response = await request(
      `${baseUrl}${path}`,
      body === undefined
        ? undefined
        : {
            method,
            headers: {
              'content-type': 'application/json',
              ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify(body),
          },
    );
    if (!response.ok) throw new ApiError(response.status);
    return schema.parse(await response.json());
  }

  return {
    health: (): Promise<Health> => send('/health', healthSchema),
    auth: {
      requestOtp: (input: RequestOtpRequest): Promise<RequestOtpResponse> =>
        send('/auth/request-otp', requestOtpResponseSchema, { body: input }),
      verifyOtp: (input: VerifyOtpRequest): Promise<AuthSession> =>
        send('/auth/verify-otp', authSessionSchema, { body: input }),
      refresh: (input: RefreshRequest): Promise<AuthSession> =>
        send('/auth/refresh', authSessionSchema, { body: input }),
    },
    users: {
      updateProfile: (input: UserProfile, accessToken: string): Promise<AuthUser> =>
        send('/users/me/profile', authUserSchema, { method: 'PUT', body: input, accessToken }),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
