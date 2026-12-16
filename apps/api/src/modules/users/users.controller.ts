import { userProfileSchema, type AuthUser, type UserProfile } from '@ivaadrop/contracts';
import { Body, Controller, Put, UseGuards } from '@nestjs/common';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { AccessTokenGuard } from '../auth/access-token.guard.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(AccessTokenGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Put('me/profile')
  updateProfile(
    @CurrentUserId() userId: string,
    @Body(new ZodValidationPipe(userProfileSchema)) body: UserProfile,
  ): Promise<AuthUser> {
    return this.users.updateProfile(userId, body);
  }
}
