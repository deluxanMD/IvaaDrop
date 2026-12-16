import { ApiError, type ApiClient } from '@ivaadrop/api-client';
import { AuthProvider, usePhoneSignIn, useAuth } from '@ivaadrop/auth-native';
import type { AuthSession } from '@ivaadrop/contracts';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';

const mockVault = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: (key: string) => Promise.resolve(mockVault.get(key) ?? null),
  setItemAsync: (key: string, value: string) => {
    mockVault.set(key, value);
    return Promise.resolve();
  },
  deleteItemAsync: (key: string) => {
    mockVault.delete(key);
    return Promise.resolve();
  },
}));

const session: AuthSession = {
  accessToken: 'access',
  accessTokenExpiresInSeconds: 900,
  refreshToken: 'refresh',
  user: { id: '2f1c3f4e-6b0a-4c55-9a39-0d7c0b0a6f10', phone: '+447700900123', profile: null },
};
const profile = { firstName: 'Priya', lastName: 'Shah', email: 'priya@example.com' };
const completed = { ...session.user, profile };
const gb = { country: 'GB', national: '7700900123' } as const;
const lk = { country: 'LK', national: '771234567' } as const;
const newer: AuthSession = { ...session, accessToken: 'newer', refreshToken: 'newer-refresh' };

function fakeApi(
  overrides: Partial<ApiClient['auth']> = {},
  updateProfile = jest.fn().mockResolvedValue(completed),
) {
  const auth = {
    requestOtp: jest.fn().mockResolvedValue({ phone: '+447700900123', expiresInSeconds: 300 }),
    verifyOtp: jest.fn().mockResolvedValue(session),
    refresh: jest.fn().mockResolvedValue(newer),
    ...overrides,
  };
  const users = { updateProfile };
  return { api: { health: jest.fn(), auth, users } as unknown as ApiClient, auth, users };
}

const storeSession = (value: AuthSession, accessTokenExpiresAt: number) =>
  mockVault.set('ivaadrop.session', JSON.stringify({ session: value, accessTokenExpiresAt }));

function Status() {
  const { status, session: current } = useAuth();
  return <Text>{`${status}:${current?.accessToken ?? 'none'}`}</Text>;
}

const wrapperFor = (api: ApiClient) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <AuthProvider api={api}>{children}</AuthProvider>;
  };

describe('AuthProvider', () => {
  beforeEach(() => mockVault.clear());

  it('starts signed out when nothing is saved', async () => {
    await render(
      <AuthProvider api={fakeApi().api}>
        <Status />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText('signedOut:none')).toBeTruthy());
  });

  it('restores a saved session that is still valid', async () => {
    storeSession(session, Date.now() + 600_000);
    const { api, auth } = fakeApi();
    await render(
      <AuthProvider api={api}>
        <Status />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText('signedIn:access')).toBeTruthy());
    expect(auth.refresh).not.toHaveBeenCalled();
  });

  it('renews an expired session with its refresh token and saves the new one', async () => {
    storeSession(session, Date.now() - 1000);
    const { api, auth } = fakeApi();
    await render(
      <AuthProvider api={api}>
        <Status />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText('signedIn:newer')).toBeTruthy());
    expect(auth.refresh).toHaveBeenCalledWith({ refreshToken: 'refresh' });
    expect(mockVault.get('ivaadrop.session')).toContain('newer-refresh');
  });

  it('forgets a session whose refresh token is refused', async () => {
    storeSession(session, Date.now() - 1000);
    const { api } = fakeApi({ refresh: jest.fn().mockRejectedValue(new ApiError(401)) });
    await render(
      <AuthProvider api={api}>
        <Status />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText('signedOut:none')).toBeTruthy());
    expect(mockVault.size).toBe(0);
  });

  it('keeps a saved session when the refresh fails for lack of signal', async () => {
    storeSession(session, Date.now() - 1000);
    const { api } = fakeApi({ refresh: jest.fn().mockRejectedValue(new TypeError('offline')) });
    await render(
      <AuthProvider api={api}>
        <Status />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText('signedOut:none')).toBeTruthy());
    expect(mockVault.size).toBe(1);
  });

  it('ignores a saved value that is not a session', async () => {
    mockVault.set('ivaadrop.session', '{"nope":true}');
    await render(
      <AuthProvider api={fakeApi().api}>
        <Status />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText('signedOut:none')).toBeTruthy());
  });
});

describe('usePhoneSignIn', () => {
  beforeEach(() => mockVault.clear());

  it('requests a code for the normalised number', async () => {
    const { api, auth } = fakeApi();
    const { result } = await renderHook(() => usePhoneSignIn(), { wrapper: wrapperFor(api) });

    let sent = false;
    await act(async () => {
      sent = await result.current.requestCode(gb);
    });

    expect(sent).toBe(true);
    expect(auth.requestOtp).toHaveBeenCalledWith({ phone: '7700900123', country: 'GB' });
    expect(result.current.error).toBeNull();
  });

  it('sends the country of a Sri Lankan number', async () => {
    const { api, auth } = fakeApi();
    const { result } = await renderHook(() => usePhoneSignIn(), { wrapper: wrapperFor(api) });

    await act(async () => {
      await result.current.requestCode(lk);
    });

    expect(auth.requestOtp).toHaveBeenCalledWith({ phone: '771234567', country: 'LK' });
  });

  it('signs in and saves the session after a correct code', async () => {
    const { api, auth } = fakeApi();
    const { result } = await renderHook(() => ({ signIn: usePhoneSignIn(), auth: useAuth() }), {
      wrapper: wrapperFor(api),
    });

    await act(async () => {
      await result.current.signIn.verifyCode(gb, '123456');
    });

    expect(auth.verifyOtp).toHaveBeenCalledWith({
      phone: '7700900123',
      country: 'GB',
      code: '123456',
    });
    expect(result.current.auth.status).toBe('signedIn');
    expect(mockVault.get('ivaadrop.session')).toContain('"accessToken":"access"');
  });

  it.each([
    [401, 'That code is wrong or has expired.'],
    [429, 'Too many tries. Please wait a few minutes.'],
    [503, 'We could not send the code. Please try again shortly.'],
  ])('explains a %i response', async (status, message) => {
    const { api } = fakeApi({ verifyOtp: jest.fn().mockRejectedValue(new ApiError(status)) });
    const { result } = await renderHook(() => usePhoneSignIn(), { wrapper: wrapperFor(api) });

    let ok = true;
    await act(async () => {
      ok = await result.current.verifyCode(gb, '123456');
    });

    expect(ok).toBe(false);
    expect(result.current.error).toBe(message);
  });

  it('explains a network failure', async () => {
    const { api } = fakeApi({ requestOtp: jest.fn().mockRejectedValue(new TypeError('offline')) });
    const { result } = await renderHook(() => usePhoneSignIn(), { wrapper: wrapperFor(api) });

    await act(async () => {
      await result.current.requestCode(gb);
    });

    expect(result.current.error).toMatch(/could not reach/i);
  });
});

describe('updating the profile', () => {
  beforeEach(() => mockVault.clear());

  const renderSignedIn = async (api: ApiClient) => {
    const { result } = await renderHook(() => useAuth(), { wrapper: wrapperFor(api) });
    await waitFor(() => expect(result.current.status).toBe('signedIn'));
    return result;
  };

  it('saves the details without moving the token expiry', async () => {
    const expiresAt = Date.now() + 600_000;
    storeSession(session, expiresAt);
    const { api, users } = fakeApi();
    const result = await renderSignedIn(api);

    await act(() => result.current.updateProfile(profile));

    expect(users.updateProfile).toHaveBeenCalledWith(profile, 'access');
    expect(result.current.session?.user.profile).toEqual(profile);
    expect(JSON.parse(mockVault.get('ivaadrop.session') ?? '')).toMatchObject({
      session: { user: { profile } },
      accessTokenExpiresAt: expiresAt,
    });
  });

  it('renews an access token that expired while the form was open', async () => {
    storeSession(session, Date.now() + 600_000);
    const { api, users } = fakeApi();
    const result = await renderSignedIn(api);
    storeSession(session, Date.now() - 1000);

    await act(() => result.current.updateProfile(profile));

    expect(users.updateProfile).toHaveBeenCalledWith(profile, 'newer');
    expect(mockVault.get('ivaadrop.session')).toContain('newer-refresh');
  });

  it('signs out when the server refuses the session', async () => {
    storeSession(session, Date.now() + 600_000);
    const { api } = fakeApi({}, jest.fn().mockRejectedValue(new ApiError(401)));
    const result = await renderSignedIn(api);

    await act(async () => {
      await expect(result.current.updateProfile(profile)).rejects.toThrow('401');
    });

    expect(result.current.status).toBe('signedOut');
    expect(mockVault.size).toBe(0);
  });
});
