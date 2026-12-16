import { authSessionSchema } from '@ivaadrop/contracts';
import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAuthTestModule, type RecordingSmsSender } from './support/auth-test-module.js';

const phone = '+447700900123';
const session = (response: { body: unknown }) => authSessionSchema.parse(response.body);

describe('phone sign-in', () => {
  let app: INestApplication<Server>;
  let sms: RecordingSmsSender;

  beforeEach(async () => {
    const setup = await createAuthTestModule();
    sms = setup.sms;
    app = setup.module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    vi.useRealTimers();
    await app.close();
  });

  const requestOtp = (body: unknown) =>
    request(app.getHttpServer())
      .post('/auth/request-otp')
      .send(body as object);
  const verifyOtp = (body: unknown) =>
    request(app.getHttpServer())
      .post('/auth/verify-otp')
      .send(body as object);

  it('registers a new user: request a code, verify it, get a session', async () => {
    await requestOtp({ phone: '07700 900123' })
      .expect(200)
      .expect({ phone, expiresInSeconds: 300 });
    expect(sms.sent).toHaveLength(1);
    expect(sms.sent[0]?.to).toBe(phone);

    const response = await verifyOtp({ phone: '+44 7700 900123', code: sms.lastCode() }).expect(
      200,
    );
    expect(session(response)).toMatchObject({ accessTokenExpiresInSeconds: 900, user: { phone } });
  });

  it('signs an existing user in to the same account', async () => {
    await requestOtp({ phone }).expect(200);
    const first = await verifyOtp({ phone, code: sms.lastCode() }).expect(200);
    await requestOtp({ phone }).expect(200);
    const second = await verifyOtp({ phone, code: sms.lastCode() }).expect(200);
    expect(session(second).user.id).toBe(session(first).user.id);
  });

  it('refuses a code that was already used', async () => {
    await requestOtp({ phone }).expect(200);
    const code = sms.lastCode();
    await verifyOtp({ phone, code }).expect(200);
    await verifyOtp({ phone, code }).expect(401);
  });

  it('refuses a wrong code and locks the challenge after too many tries', async () => {
    await requestOtp({ phone }).expect(200);
    const code = sms.lastCode();
    const wrong = code === '000000' ? '000001' : '000000';
    for (let i = 0; i < 3; i += 1) await verifyOtp({ phone, code: wrong }).expect(401);
    await verifyOtp({ phone, code }).expect(401);
  });

  it('refuses an expired code', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    await requestOtp({ phone }).expect(200);
    vi.setSystemTime(Date.now() + 301_000);
    await verifyOtp({ phone, code: sms.lastCode() }).expect(401);
  });

  it('invalidates the earlier code when another is requested', async () => {
    await requestOtp({ phone }).expect(200);
    const first = sms.lastCode();
    await requestOtp({ phone }).expect(200);
    const second = sms.lastCode();
    if (first !== second) await verifyOtp({ phone, code: first }).expect(401);
    await verifyOtp({ phone, code: second }).expect(200);
  });

  it('rate limits code requests per phone number', async () => {
    for (let i = 0; i < 3; i += 1) await requestOtp({ phone }).expect(200);
    await requestOtp({ phone }).expect(429);
    expect(sms.sent).toHaveLength(3);
  });

  it('rejects numbers that are not UK mobiles and malformed bodies', async () => {
    await requestOtp({ phone: '020 7946 0958' }).expect(400);
    await requestOtp({}).expect(400);
    await verifyOtp({ phone, code: '12' }).expect(400);
    await verifyOtp({ phone, code: 'abcdef' }).expect(400);
  });

  it('reports a delivery failure and lets the user try again', async () => {
    sms.failNext = true;
    await requestOtp({ phone }).expect(503);
    await requestOtp({ phone }).expect(200);
    await verifyOtp({ phone, code: sms.lastCode() }).expect(200);
  });

  it('refreshes a session once per refresh token', async () => {
    await requestOtp({ phone }).expect(200);
    const first = session(await verifyOtp({ phone, code: sms.lastCode() }).expect(200));
    const refresh = (refreshToken: string) =>
      request(app.getHttpServer()).post('/auth/refresh').send({ refreshToken });

    const next = session(await refresh(first.refreshToken).expect(200));
    expect(next.refreshToken).not.toBe(first.refreshToken);
    await refresh(first.refreshToken).expect(401);
    await refresh('nonsense').expect(401);
  });

  it('registers a Sri Lankan number when the country is LK', async () => {
    await requestOtp({ phone: '077 123 4567', country: 'LK' })
      .expect(200)
      .expect({ phone: '+94771234567', expiresInSeconds: 300 });
    expect(sms.sent[0]?.to).toBe('+94771234567');

    const response = await verifyOtp({
      phone: '+94 77 123 4567',
      country: 'LK',
      code: sms.lastCode(),
    }).expect(200);
    expect(session(response).user.phone).toBe('+94771234567');
  });

  it('reads the number by its country', async () => {
    await requestOtp({ phone: '07700 900123', country: 'LK' }).expect(400);
    await requestOtp({ phone: '077 123 4567' }).expect(400);
    await requestOtp({ phone: '077 123 4567', country: 'US' }).expect(400);
  });
});
