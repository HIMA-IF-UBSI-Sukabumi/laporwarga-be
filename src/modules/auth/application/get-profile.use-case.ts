import { Inject, Injectable } from '@nestjs/common';
import type { PublicUser } from '../../users/domain/user.entity.js';
import { UserNotFoundError } from '../../users/domain/user.error.js';
import { AUTH_USER_PORT, type AuthUserPort } from '../domain/auth.port.js';

@Injectable()
export class GetProfileUseCase {
  constructor(@Inject(AUTH_USER_PORT) private readonly userPort: AuthUserPort) {}

  async execute(userId: string): Promise<PublicUser> {
    const user = await this.userPort.findUserById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }
}
