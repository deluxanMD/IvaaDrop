import type { PhoneNumber } from '@ivaadrop/utils';
import { useCallback, useState } from 'react';
import { useAuth } from './auth-context';
import { signInErrorMessage } from './sign-in-error';

/**
 * Phone sign-in calls with their loading and error state. Both functions take the number's
 * country and national digits and resolve to whether the call worked, so a screen can decide where to go next.
 */
export function usePhoneSignIn() {
  const { api, signIn } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (action: () => Promise<void>) => {
    setPending(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (caught) {
      setError(signInErrorMessage(caught));
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  const requestCode = useCallback(
    (phone: PhoneNumber) =>
      run(async () => {
        await api.auth.requestOtp({ phone: phone.national, country: phone.country });
      }),
    [api, run],
  );

  const verifyCode = useCallback(
    (phone: PhoneNumber, code: string) =>
      run(async () => {
        await signIn(
          await api.auth.verifyOtp({ phone: phone.national, country: phone.country, code }),
        );
      }),
    [api, run, signIn],
  );

  return { pending, error, requestCode, verifyCode };
}
