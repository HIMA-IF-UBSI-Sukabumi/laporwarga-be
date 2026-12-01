import { Inject, Injectable } from '@nestjs/common';
import type { PublicUser } from '../domain/user.entity.js';
import { UserNotFoundError } from '../domain/user.error.js';
import { USER_PORT, type UserPort } from '../domain/user.port.js';

@Injectable()
export class GetProfileUseCase {
  constructor(@Inject(USER_PORT) private readonly userPort: UserPort) {}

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
