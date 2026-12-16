import { describe, expect, it, vi } from 'vitest';
import { TwilioSmsSender } from './twilio-sms-sender.js';

const config = { accountSid: 'ACtest', authToken: 'secret-token', fromNumber: '+15005550006' };

function senderWith(response: Response | Error) {
  const fetchMock = vi.fn<typeof fetch>(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  return { fetchMock, sender: new TwilioSmsSender({ ...config, fetch: fetchMock }) };
}

describe('TwilioSmsSender', () => {
  it('posts the message to the Messages API with basic auth', async () => {
    const { fetchMock, sender } = senderWith(new Response('{}', { status: 201 }));

    await sender.send('+447700900123', 'Your code is 123456');

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://api.twilio.com/2010-04-01/Accounts/ACtest/Messages.json');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({
      Authorization: `Basic ${Buffer.from('ACtest:secret-token').toString('base64')}`,
    });
    expect(init?.body).toBeInstanceOf(URLSearchParams);
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({
      To: '+447700900123',
      From: '+15005550006',
      Body: 'Your code is 123456',
    });
  });

  it('fails with the Twilio error code but never the message body or token', async () => {
    const { sender } = senderWith(
      new Response(JSON.stringify({ code: 21608, message: 'Unverified number' }), { status: 400 }),
    );

    const error = await sender.send('+94771234567', 'Your code is 654321').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(Error);
    const message = String((error as Error).message);
    expect(message).toContain('HTTP 400');
    expect(message).toContain('21608');
    expect(message).not.toContain('654321');
    expect(message).not.toContain('secret-token');
  });

  it('fails with the status alone when the error is not JSON', async () => {
    const { sender } = senderWith(new Response('oops', { status: 503 }));
    await expect(sender.send('+447700900123', 'x')).rejects.toThrow(/HTTP 503$/);
  });

  it('fails when the request cannot be made', async () => {
    const { sender } = senderWith(new TypeError('network down'));
    await expect(sender.send('+447700900123', 'Your code is 111111')).rejects.toThrow(
      'Twilio request failed: TypeError',
    );
  });
});
