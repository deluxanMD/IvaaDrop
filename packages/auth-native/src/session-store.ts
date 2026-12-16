import { authSessionSchema, type AuthSession, type AuthUser } from '@ivaadrop/contracts';
import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

const KEY = 'ivaadrop.session';

const storedSessionSchema = z.object({
  session: authSessionSchema,
  /** Milliseconds since the epoch, worked out when the session was saved. */
  accessTokenExpiresAt: z.number(),
});

export type StoredSession = z.infer<typeof storedSessionSchema>;

/** Keeps the session in the device keychain (iOS) or keystore (Android), never in plain storage. */
export const sessionStore = {
  async save(session: AuthSession, now = Date.now()): Promise<StoredSession> {
    const stored = {
      session,
      accessTokenExpiresAt: now + session.accessTokenExpiresInSeconds * 1000,
    };
    await SecureStore.setItemAsync(KEY, JSON.stringify(stored));
    return stored;
  },

  /** Updates the stored user without changing when the access token expires. */
  async saveUser(stored: StoredSession, user: AuthUser): Promise<StoredSession> {
    const next = { ...stored, session: { ...stored.session, user } };
    await SecureStore.setItemAsync(KEY, JSON.stringify(next));
    return next;
  },

  /** Returns `null` when nothing is stored or what is stored is not a valid session. */
  async load(): Promise<StoredSession | null> {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    try {
      return storedSessionSchema.parse(JSON.parse(raw));
    } catch {
      return null;
    }
  },

  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(KEY);
  },
};
