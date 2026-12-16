import type { ApiClient } from '@ivaadrop/api-client';
import type { AuthSession, UserProfile } from '@ivaadrop/contracts';
import { createContext, useContext } from 'react';

export type AuthState = {
  /** `loading` until the stored session has been read and, if needed, refreshed. */
  status: 'loading' | 'signedOut' | 'signedIn';
  session: AuthSession | null;
  api: ApiClient;
  /** Stores a session returned by verify-OTP. */
  signIn: (session: AuthSession) => Promise<void>;
  /** Forgets the session on this device. */
  signOut: () => Promise<void>;
  /** Saves the signed-in user's details and updates the session with them. */
  updateProfile: (profile: UserProfile) => Promise<void>;
};

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
