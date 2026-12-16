import { describe, expect, it, vi } from 'vitest';
import { ApiError, createApiClient } from './index.js';

const respond =
  (body: unknown, status = 200) =>
  () =>
    Promise.resolve(new Response(JSON.stringify(body), { status }));

const session = {
  accessToken: 'jwt',
  accessTokenExpiresInSeconds: 900,
  refreshToken: 'refresh',
  user: { id: '2f1c3f4e-6b0a-4c55-9a39-0d7c0b0a6f10', phone: '+447700900123', profile: null },
};

describe('createApiClient', () => {
  it('returns a validated health response', async () => {
    const api = createApiClient({ baseUrl: 'http://api.test', fetch: respond({ status: 'ok' }) });
    await expect(api.health()).resolves.toEqual({ status: 'ok' });
  });

  it('rejects a failed request', async () => {
    const api = createApiClient({ baseUrl: 'http://api.test', fetch: respond({}, 500) });
    await expect(api.health()).rejects.toThrow('500');
  });
});

describe('auth', () => {
  it('posts the phone number to request a code', async () => {
    const fetch = vi.fn(respond({ phone: '+447700900123', expiresInSeconds: 300 }));
    const api = createApiClient({ baseUrl: 'http://api.test', fetch });

    await expect(api.auth.requestOtp({ phone: '07700 900123', country: 'GB' })).resolves.toEqual({
      phone: '+447700900123',
      expiresInSeconds: 300,
    });
    expect(fetch).toHaveBeenCalledWith('http://api.test/auth/request-otp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '07700 900123', country: 'GB' }),
    });
  });

  it('returns the validated session after verifying a code', async () => {
    const api = createApiClient({ baseUrl: 'http://api.test', fetch: respond(session) });
    await expect(
      api.auth.verifyOtp({ phone: '07700900123', country: 'GB', code: '123456' }),
    ).resolves.toEqual(session);
  });

  it('refreshes a session', async () => {
    const api = createApiClient({ baseUrl: 'http://api.test', fetch: respond(session) });
    await expect(api.auth.refresh({ refreshToken: 'refresh' })).resolves.toEqual(session);
  });

  it('exposes the status of a refused code', async () => {
    const api = createApiClient({ baseUrl: 'http://api.test', fetch: respond({}, 401) });
    const failure = await api.auth
      .verifyOtp({ phone: '07700900123', country: 'GB', code: '000000' })
      .catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ status: 401 });
  });

  it('rejects a malformed session', async () => {
    const api = createApiClient({ baseUrl: 'http://api.test', fetch: respond({ nope: true }) });
    await expect(api.auth.refresh({ refreshToken: 'x' })).rejects.toThrow();
  });
});

describe('users', () => {
  it('puts the profile with the access token', async () => {
    const profile = { firstName: 'Priya', lastName: 'Shah', email: 'priya@example.com' };
    const user = { ...session.user, profile };
    const fetch = vi.fn(respond(user));
    const api = createApiClient({ baseUrl: 'http://api.test', fetch });

    await expect(api.users.updateProfile(profile, 'jwt')).resolves.toEqual(user);
    expect(fetch).toHaveBeenCalledWith('http://api.test/users/me/profile', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: 'Bearer jwt' },
      body: JSON.stringify(profile),
    });
  });
});
