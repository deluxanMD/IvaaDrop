import { ApiError, type ApiClient } from '@ivaadrop/api-client';
import type { AuthSession, UserProfile } from '@ivaadrop/contracts';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type AuthState } from './auth-context';
import { renewIfExpired } from './renew-session';
import { sessionStore, type StoredSession } from './session-store';

type Status = AuthState['status'];

/** Restores the saved session on launch, renewing it with the refresh token if it has expired. */
async function restoreSession(api: ApiClient): Promise<StoredSession | null> {
  const stored = await sessionStore.load();
  if (!stored) return null;

  try {
    return await renewIfExpired(api, stored);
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

  const updateProfile = useCallback(
    async (profile: UserProfile) => {
      try {
        const stored = await sessionStore.load();
        if (!stored) return await signOut();
        const fresh = await renewIfExpired(api, stored);
        const user = await api.users.updateProfile(profile, fresh.session.accessToken);
        setSession((await sessionStore.saveUser(fresh, user)).session);
      } catch (error) {
        // The server no longer accepts this session, so only signing in again can help.
        if (error instanceof ApiError && error.status === 401) await signOut();
        throw error;
      }
    },
    [api, signOut],
  );

  const value = useMemo(
    () => ({ status, session, api, signIn, signOut, updateProfile }),
    [status, session, api, signIn, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
