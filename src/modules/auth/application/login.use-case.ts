import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession } from '../domain/auth.entity.js';
import { InvalidCredentialsError } from '../domain/auth.error.js';
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
  TOKEN_PORT,
  type TokenPort,
  AUTH_USER_PORT,
  type AuthUserPort,
} from '../domain/auth.port.js';

export interface LoginCommand {
  email: string;
  password: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(AUTH_USER_PORT) private readonly userPort: AuthUserPort,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(TOKEN_PORT) private readonly tokenPort: TokenPort,
  ) {}

  async execute(command: LoginCommand): Promise<AuthSession> {
    const email = command.email.trim().toLowerCase();
    const user = await this.userPort.findUserByEmail(email);

    // Always run verify even when user is missing to prevent timing-based user enumeration.
    const isValid = await this.passwordHasher.verify(
      command.password,
      user?.password,
    );
    if (!isValid || !user) {
      throw new InvalidCredentialsError();
    }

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
