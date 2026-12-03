import { Inject, Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import type { PublicUser } from '../../../users/domain/user.entity.js';
import {
  AUTH_USER_PORT,
  type AuthUserPort,
} from '../../domain/auth.port.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: PublicUser;
    refreshTokens: false;
  }
}

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<PublicUser> {
  constructor(
    @Inject(AUTH_USER_PORT) private readonly userPort: AuthUserPort,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 1 });
  }

  async validate({ sub }: JwtClaims): Promise<PublicUser | null> {
    if (!sub) return null;

    const user = await this.userPort.findUserById(sub);
    if (!user) return null;

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }
}
