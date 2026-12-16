import { z } from 'zod';
import { userProfileSchema } from './profile.js';

/** What the user typed. The API normalises it to E.164, so any common local format is accepted. */
const phoneInputSchema = z.string().trim().min(1).max(32);

/**
 * Countries a phone number can belong to. The dial codes and number rules live in
 * `@ivaadrop/utils`; keep the two lists in step.
 */
export const countryCodeSchema = z.enum(['GB', 'LK']);
export type CountryCode = z.infer<typeof countryCodeSchema>;
export const countryCodes = countryCodeSchema.options;

export const otpCodeLength = 6;
export const otpCodeSchema = z.string().regex(new RegExp(`^\\d{${otpCodeLength}}$`));

/** `country` says how to read `phone`; it defaults to the United Kingdom. */
export const requestOtpRequestSchema = z.object({
  phone: phoneInputSchema,
  country: countryCodeSchema.default('GB'),
});
export type RequestOtpRequest = z.infer<typeof requestOtpRequestSchema>;

export const requestOtpResponseSchema = z.object({
  /** The normalised E.164 number the code was sent to. */
  phone: z.string(),
  expiresInSeconds: z.number().int().positive(),
});
export type RequestOtpResponse = z.infer<typeof requestOtpResponseSchema>;

export const verifyOtpRequestSchema = z.object({
  phone: phoneInputSchema,
  country: countryCodeSchema.default('GB'),
  code: otpCodeSchema,
});
export type VerifyOtpRequest = z.infer<typeof verifyOtpRequestSchema>;

export const refreshRequestSchema = z.object({ refreshToken: z.string().min(1).max(256) });
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

export const authUserSchema = z.object({
  id: z.uuid(),
  phone: z.string(),
  /** `null` until the user has given their details, which the apps ask for after sign-in. */
  profile: userProfileSchema.nullable().default(null),
});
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
