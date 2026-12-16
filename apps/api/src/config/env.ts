import { z } from 'zod';

const positiveInt = (fallback: number) => z.coerce.number().int().positive().default(fallback);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.url(),
    /** PEM certificate authority that signed the database server certificate (managed databases). */
    DATABASE_CA_CERT: z
      .string()
      .optional()
      .transform((value) => (value?.trim() ? value : undefined)),
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((value) => value.split(',').filter(Boolean)),

    /** Signs access tokens and keys the hash of one-time codes. At least 32 characters. */
    AUTH_SECRET: z.string().min(32),
    ACCESS_TOKEN_TTL_SECONDS: positiveInt(15 * 60),
    REFRESH_TOKEN_TTL_DAYS: positiveInt(30),

    OTP_TTL_SECONDS: positiveInt(5 * 60),
    OTP_MAX_ATTEMPTS: positiveInt(5),
    /** Rate limits for requesting codes, counted over `OTP_RATE_WINDOW_SECONDS`. */
    OTP_RATE_WINDOW_SECONDS: positiveInt(10 * 60),
    OTP_REQUESTS_PER_PHONE: positiveInt(3),
    OTP_REQUESTS_PER_IP: positiveInt(10),
    /** Trust `X-Forwarded-For` (set on App Platform, where the API sits behind a proxy). */
    TRUST_PROXY: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),

    SMS_PROVIDER: z.enum(['console', 'twilio', 'twilio-verify']).default('console'),
    TWILIO_ACCOUNT_SID: z.string().optional(),
    TWILIO_AUTH_TOKEN: z.string().optional(),
    TWILIO_FROM_NUMBER: z.string().optional(),
    TWILIO_VERIFY_SERVICE_SID: z.string().optional(),
  })
  .superRefine((env, context) => {
    if (env.SMS_PROVIDER === 'console' && env.NODE_ENV === 'production') {
      context.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message: 'The console sender logs codes in plain text and cannot be used in production',
      });
    }
    const required = {
      twilio: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER'],
      'twilio-verify': ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_VERIFY_SERVICE_SID'],
      console: [],
    } as const;
    for (const key of required[env.SMS_PROVIDER]) {
      if (!env[key]) {
        context.addIssue({
          code: 'custom',
          path: [key],
          message: `Required for ${env.SMS_PROVIDER}`,
        });
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

/** Fails fast at startup when configuration is missing or invalid. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  return envSchema.parse(source);
}

/** Injection token for the validated environment. */
export const ENV = Symbol('ENV');
