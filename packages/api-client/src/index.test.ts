import { describe, expect, it } from 'vitest';
import { createApiClient } from './index.js';

const respond =
  (body: unknown, status = 200) =>
  () =>
    Promise.resolve(new Response(JSON.stringify(body), { status }));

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
