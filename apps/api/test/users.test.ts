import { authSessionSchema } from '@ivaadrop/contracts';
import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAuthTestModule, type RecordingSmsSender } from './support/auth-test-module.js';

const phone = '+447700900123';
const profile = { firstName: 'Priya', lastName: 'Shah', email: 'priya@example.com' };

describe('user profile', () => {
  let app: INestApplication<Server>;
  let sms: RecordingSmsSender;

  beforeEach(async () => {
    const setup = await createAuthTestModule();
    sms = setup.sms;
    app = setup.module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const signIn = async () => {
    await request(app.getHttpServer()).post('/auth/request-otp').send({ phone }).expect(200);
    const response = await request(app.getHttpServer())
      .post('/auth/verify-otp')
      .send({ phone, code: sms.lastCode() })
      .expect(200);
    return authSessionSchema.parse(response.body);
  };
  const save = (body: object, authorization?: string) => {
    const call = request(app.getHttpServer()).put('/users/me/profile');
    if (authorization) void call.set('authorization', authorization);
    return call.send(body);
  };

  it('saves the details and returns them with every later session', async () => {
    const first = await signIn();
    expect(first.user.profile).toBeNull();

    await save({ ...profile, firstName: '  Priya ' }, `Bearer ${first.accessToken}`)
      .expect(200)
      .expect({ id: first.user.id, phone, profile });

    expect((await signIn()).user.profile).toEqual(profile);
    const refreshed = await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken: first.refreshToken })
      .expect(200);
    expect(authSessionSchema.parse(refreshed.body).user.profile).toEqual(profile);
  });

  it('refuses a missing or bad access token', async () => {
    await save(profile).expect(401);
    await save(profile, 'Bearer nonsense').expect(401);
    await save(profile, 'Basic abc').expect(401);
  });

  it('rejects incomplete or invalid details', async () => {
    const { accessToken } = await signIn();
    const authorization = `Bearer ${accessToken}`;

    await save({}, authorization).expect(400);
    await save({ ...profile, firstName: '   ' }, authorization).expect(400);
    await save({ ...profile, lastName: 'x'.repeat(51) }, authorization).expect(400);
    await save({ ...profile, email: 'not-an-email' }, authorization).expect(400);
  });
});
