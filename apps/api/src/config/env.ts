import { z } from 'zod';

const envSchema = z.object({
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
});

export type Env = z.infer<typeof envSchema>;

/** Fails fast at startup when configuration is missing or invalid. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  return envSchema.parse(source);
}
