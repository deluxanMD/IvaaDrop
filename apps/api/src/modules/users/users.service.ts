import type { AuthUser, UserProfile } from '@ivaadrop/contracts';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { toAuthUser } from '../auth/to-auth-user.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async updateProfile(userId: string, profile: UserProfile): Promise<AuthUser> {
    return toAuthUser(await this.prisma.user.update({ where: { id: userId }, data: profile }));
  }
}
