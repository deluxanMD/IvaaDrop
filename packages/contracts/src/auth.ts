import { z } from 'zod';

/** What the user typed. The API normalises it to E.164, so any common UK format is accepted. */
const phoneInputSchema = z.string().trim().min(1).max(32);

export const otpCodeLength = 6;
export const otpCodeSchema = z.string().regex(new RegExp(`^\\d{${otpCodeLength}}$`));

export const requestOtpRequestSchema = z.object({ phone: phoneInputSchema });
export type RequestOtpRequest = z.infer<typeof requestOtpRequestSchema>;

export const requestOtpResponseSchema = z.object({
  /** The normalised E.164 number the code was sent to. */
  phone: z.string(),
  expiresInSeconds: z.number().int().positive(),
});
export type RequestOtpResponse = z.infer<typeof requestOtpResponseSchema>;

export const verifyOtpRequestSchema = z.object({ phone: phoneInputSchema, code: otpCodeSchema });
export type VerifyOtpRequest = z.infer<typeof verifyOtpRequestSchema>;

export const refreshRequestSchema = z.object({ refreshToken: z.string().min(1).max(256) });
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

export const authUserSchema = z.object({ id: z.uuid(), phone: z.string() });
export type AuthUser = z.infer<typeof authUserSchema>;

/** Returned by verify-OTP and refresh. The access token is a short-lived JWT. */
export const authSessionSchema = z.object({
  accessToken: z.string(),
  accessTokenExpiresInSeconds: z.number().int().positive(),
  /** Opaque and single use: each refresh returns a new one. */
  refreshToken: z.string(),
  user: authUserSchema,
});
export type AuthSession = z.infer<typeof authSessionSchema>;
