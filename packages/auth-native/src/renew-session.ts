import type { ApiClient } from '@ivaadrop/api-client';
import { sessionStore, type StoredSession } from './session-store';

/** A token this close to expiry is renewed before use. */
const EXPIRY_MARGIN_MS = 30_000;

/** Returns the session as it is, or a saved new one if its access token has expired. */
export async function renewIfExpired(
  api: ApiClient,
  stored: StoredSession,
): Promise<StoredSession> {
  if (stored.accessTokenExpiresAt - EXPIRY_MARGIN_MS > Date.now()) return stored;
  return sessionStore.save(await api.auth.refresh({ refreshToken: stored.session.refreshToken }));
}
