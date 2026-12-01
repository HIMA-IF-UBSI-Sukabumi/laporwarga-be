import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession } from '../domain/user.entity.js';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
  TOKEN_PORT,
  type TokenPort,
  USER_PORT,
  type UserPort,
} from '../domain/user.port.js';

export interface RegisterCommand {
  fullName: string;
  email: string;
  password: string;
}

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(TOKEN_PORT) private readonly tokenPort: TokenPort,
  ) {}

  async execute(command: RegisterCommand): Promise<AuthSession> {
    const email = command.email.trim().toLowerCase();
    const passwordHash = await this.passwordHasher.hash(command.password);

    const user = await this.userPort.createUser({
      fullName: command.fullName.trim(),
      email,
      password: passwordHash,
      role: 'warga',
    });

    const accessToken = await this.tokenPort.issueAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      fullName: user.fullName,
      email: user.email,
      accessToken,
    };
  }
}
