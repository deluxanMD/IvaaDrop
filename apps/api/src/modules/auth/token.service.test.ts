import { UnauthorizedException } from '@nestjs/common';
import { decodeJwt } from 'jose';
import { beforeEach, describe, expect, it } from 'vitest';
import { createAuthTestModule, testEnv } from '../../../test/support/auth-test-module.js';
import { TokenService } from './token.service.js';

const user = { id: '2f1c3f4e-6b0a-4c55-9a39-0d7c0b0a6f10', phone: '+447700900123', profile: null };
const now = new Date('2026-01-01T12:00:00Z');

describe('TokenService', () => {
  let tokens: TokenService;

  beforeEach(async () => {
    const { module, prisma } = await createAuthTestModule();
    await prisma.user.upsert({ where: { id: user.id }, update: {}, create: user });
    tokens = module.get(TokenService);
  });

  it('issues a short-lived access token for the user', async () => {
    const session = await tokens.issueSession(user, now);
    const claims = decodeJwt(session.accessToken);
    expect(claims.sub).toBe(user.id);
    expect(claims.exp).toBe(Math.floor(now.getTime() / 1000) + testEnv.ACCESS_TOKEN_TTL_SECONDS);
    expect(session.refreshToken).not.toBe(session.accessToken);
  });

  it('verifies its own access tokens and nothing else', async () => {
    const { accessToken } = await tokens.issueSession(user);
    await expect(tokens.verifyAccessToken(accessToken)).resolves.toBe(user.id);
    await expect(tokens.verifyAccessToken(`${accessToken}x`)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(tokens.verifyAccessToken('not-a-token')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rotates the refresh token', async () => {
    const first = await tokens.issueSession(user, now);
    const second = await tokens.refresh(first.refreshToken, now);
    expect(second.refreshToken).not.toBe(first.refreshToken);
    expect(second.user).toEqual(user);
  });

  it('treats a reused refresh token as theft and revokes the newer one too', async () => {
    const first = await tokens.issueSession(user, now);
    const second = await tokens.refresh(first.refreshToken, now);
    await expect(tokens.refresh(first.refreshToken, now)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(tokens.refresh(second.refreshToken, now)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects unknown and expired refresh tokens', async () => {
    await expect(tokens.refresh('unknown', now)).rejects.toBeInstanceOf(UnauthorizedException);
    const { refreshToken } = await tokens.issueSession(user, now);
    const later = new Date(now.getTime() + (testEnv.REFRESH_TOKEN_TTL_DAYS + 1) * 86_400_000);
    await expect(tokens.refresh(refreshToken, later)).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
