import { createParamDecorator, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest } from './access-token.guard.js';

/** The signed-in user's id, on routes protected by `AccessTokenGuard`. */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const { userId } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!userId) throw new UnauthorizedException('Missing access token');
    return userId;
  },
);
