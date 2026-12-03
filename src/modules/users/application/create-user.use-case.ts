import { Inject, Injectable } from '@nestjs/common';
import type {
  CreateUserInput,
  PublicUser,
  UserRole,
} from '../domain/user.entity.js';
import {
  USER_PASSWORD_HASHER_PORT,
  USER_PORT,
  type UserPasswordHasherPort,
  type UserPort,
} from '../domain/user.port.js';

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort,
    @Inject(USER_PASSWORD_HASHER_PORT)
    private readonly passwordHasher: UserPasswordHasherPort,
  ) {}

  async execute(command: CreateUserInput): Promise<PublicUser> {
    const email = command.email.trim().toLowerCase();
    const passwordHash = await this.passwordHasher.hash(command.password);
    const userRole: UserRole = command.role;

    const user = await this.userPort.createUser({
      fullName: command.fullName.trim(),
      email,
      password: passwordHash,
      role: userRole,
    });

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }
}
