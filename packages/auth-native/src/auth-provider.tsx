import { ApiError, type ApiClient } from '@ivaadrop/api-client';
import type { AuthSession } from '@ivaadrop/contracts';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type AuthState } from './auth-context';
import { sessionStore, type StoredSession } from './session-store';

/** A token this close to expiry is renewed before use. */
const EXPIRY_MARGIN_MS = 30_000;

type Status = AuthState['status'];

/** Restores the saved session on launch, renewing it with the refresh token if it has expired. */
async function restoreSession(api: ApiClient): Promise<StoredSession | null> {
  const stored = await sessionStore.load();
  if (!stored) return null;
  if (stored.accessTokenExpiresAt - EXPIRY_MARGIN_MS > Date.now()) return stored;

  try {
    return await sessionStore.save(
      await api.auth.refresh({ refreshToken: stored.session.refreshToken }),
    );
  } catch (error) {
    // A refused token is dead for good. Anything else, such as no signal, may pass, so keep it.
    if (error instanceof ApiError) await sessionStore.clear();
    return null;
  }
}

export function AuthProvider({ api, children }: { api: ApiClient; children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    let cancelled = false;
    void restoreSession(api)
      .catch(() => null)
      .then((stored) => {
        if (cancelled) return;
        setSession(stored?.session ?? null);
        setStatus(stored ? 'signedIn' : 'signedOut');
      });
    return () => {
      cancelled = true;
    };
  }, [api]);

  const signIn = useCallback(async (next: AuthSession) => {
    await sessionStore.save(next);
    setSession(next);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    await sessionStore.clear();
    setSession(null);
    setStatus('signedOut');
  }, []);

  const value = useMemo(
    () => ({ status, session, api, signIn, signOut }),
    [status, session, api, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
