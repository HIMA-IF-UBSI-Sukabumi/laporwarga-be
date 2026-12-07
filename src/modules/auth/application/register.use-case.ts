import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession } from '../domain/auth.entity.js';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
  TOKEN_PORT,
  type TokenPort,
  AUTH_USER_PORT,
  type AuthUserPort,
} from '../domain/auth.port.js';

export interface RegisterCommand {
  fullName: string;
  email: string;
  password: string;
}

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(AUTH_USER_PORT) private readonly userPort: AuthUserPort,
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
      role: user.role,
      accessToken,
    };
  }
}
