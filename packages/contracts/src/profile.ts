import { z } from 'zod';

export const nameMaxLength = 50;
export const emailMaxLength = 254;

const nameSchema = z.string().trim().min(1).max(nameMaxLength);

/** The details collected from a new user. The email address is not verified. */
export const userProfileSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: z.string().trim().max(emailMaxLength).pipe(z.email()),
});
export type UserProfile = z.infer<typeof userProfileSchema>;
