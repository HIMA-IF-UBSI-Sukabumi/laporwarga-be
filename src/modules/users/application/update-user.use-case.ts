import { Inject, Injectable } from '@nestjs/common';
import type { PublicUser, UpdateUserInput } from '../domain/user.entity.js';
import { UserNotFoundError } from '../domain/user.error.js';
import {
  USER_PASSWORD_HASHER_PORT,
  USER_PORT,
  type UserPasswordHasherPort,
  type UserPort,
} from '../domain/user.port.js';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort,
    @Inject(USER_PASSWORD_HASHER_PORT)
    private readonly passwordHasher: UserPasswordHasherPort,
  ) {}

  async execute(id: string, command: UpdateUserInput): Promise<PublicUser> {
    const existingUser = await this.userPort.findUserById(id);
    if (!existingUser) {
      throw new UserNotFoundError();
    }

    const hashedPassword =
      command.password !== undefined
        ? await this.passwordHasher.hash(command.password)
        : undefined;

    const updated = await this.userPort.updateUser(id, {
      ...command,
      ...(hashedPassword !== undefined ? { password: hashedPassword } : {}),
    });

    if (!updated) {
      throw new UserNotFoundError();
    }

    return {
      id: updated.id,
      fullName: updated.fullName,
      email: updated.email,
      role: updated.role,
    };
  }
}
