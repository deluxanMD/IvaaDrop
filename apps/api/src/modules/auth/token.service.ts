import type { AuthSession } from '@ivaadrop/contracts';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { SignJWT, jwtVerify } from 'jose';
import { createHash, randomBytes } from 'node:crypto';
import { ENV, type Env } from '../../config/env.js';
import { PrismaService } from '../../database/prisma.service.js';

type TokenEnv = Pick<Env, 'AUTH_SECRET' | 'ACCESS_TOKEN_TTL_SECONDS' | 'REFRESH_TOKEN_TTL_DAYS'>;

const issuer = 'ivaadrop-api';
const algorithm = 'HS256';
const day = 24 * 60 * 60 * 1000;

export interface TokenUser {
  id: string;
  phone: string;
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/**
 * Access tokens are short-lived HS256 JWTs. Refresh tokens are random, opaque, single use and
 * stored only as a SHA-256 hash. Each refresh rotates the token; presenting one that was already
 * used signals theft, so every refresh token of that user is revoked.
 */
@Injectable()
export class TokenService {
  private readonly key: Uint8Array;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(ENV) private readonly env: TokenEnv,
  ) {
    this.key = new TextEncoder().encode(env.AUTH_SECRET);
  }

  async issueSession(user: TokenUser, now = new Date()): Promise<AuthSession> {
    const issuedAt = Math.floor(now.getTime() / 1000);
    const accessToken = await new SignJWT({ phone: user.phone })
      .setProtectedHeader({ alg: algorithm })
      .setSubject(user.id)
      .setIssuer(issuer)
      .setIssuedAt(issuedAt)
      .setExpirationTime(issuedAt + this.env.ACCESS_TOKEN_TTL_SECONDS)
      .sign(this.key);

    const refreshToken = randomBytes(32).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(now.getTime() + this.env.REFRESH_TOKEN_TTL_DAYS * day),
      },
    });

    return {
      accessToken,
      accessTokenExpiresInSeconds: this.env.ACCESS_TOKEN_TTL_SECONDS,
      refreshToken,
      user,
    };
  }

  /** Trades a refresh token for a new session. Throws 401 if it is unknown, used or expired. */
  async refresh(refreshToken: string, now = new Date()): Promise<AuthSession> {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
      include: { user: true },
    });
    if (!stored) throw new UnauthorizedException('Invalid refresh token');

    if (stored.revokedAt) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: now },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (stored.expiresAt <= now) throw new UnauthorizedException('Invalid refresh token');

    const revoked = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: now },
    });
    if (revoked.count !== 1) throw new UnauthorizedException('Invalid refresh token');

    return this.issueSession({ id: stored.user.id, phone: stored.user.phone }, now);
  }

  /** Returns the user id from a valid access token, or throws 401. For the future auth guard. */
  async verifyAccessToken(token: string): Promise<string> {
    try {
      const { payload } = await jwtVerify(token, this.key, {
        issuer,
        algorithms: [algorithm],
      });
      if (!payload.sub) throw new Error('Missing subject');
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }
}
