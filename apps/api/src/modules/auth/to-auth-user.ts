import type { AuthUser } from '@ivaadrop/contracts';

interface UserRecord {
  id: string;
  phone: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}

/** The public shape of a stored user. The profile counts only when every part is present. */
export function toAuthUser({ id, phone, firstName, lastName, email }: UserRecord): AuthUser {
  const profile = firstName && lastName && email ? { firstName, lastName, email } : null;
  return { id, phone, profile };
}
