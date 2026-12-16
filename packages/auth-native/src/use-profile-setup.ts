import { ApiError } from '@ivaadrop/api-client';
import type { UserProfile } from '@ivaadrop/contracts';
import { useCallback, useState } from 'react';
import { useAuth } from './auth-context';

/** Saving a new user's details, with its loading and error state. */
export function useProfileSetup() {
  const { updateProfile } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveProfile = useCallback(
    async (profile: UserProfile) => {
      setPending(true);
      setError(null);
      try {
        await updateProfile(profile);
      } catch (caught) {
        setError(
          caught instanceof ApiError
            ? 'We could not save your details. Please try again.'
            : 'We could not reach Ivaa Drop. Check your connection and try again.',
        );
      } finally {
        setPending(false);
      }
    },
    [updateProfile],
  );

  return { pending, error, saveProfile };
}
