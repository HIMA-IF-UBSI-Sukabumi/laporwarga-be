import { Injectable } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import type { TokenPayload, TokenPort } from '../../domain/user.port.js';

@Injectable()
export class NestjsTokenAdapter implements TokenPort {
  constructor(private readonly tokenService: TokenService) {}

  async issueAccessToken(payload: TokenPayload): Promise<string> {
    const issued = await this.tokenService.issue(payload.userId, {
      claims: { email: payload.email, role: payload.role },
      method: 'password',
    });

    return issued.accessToken;
  }
}
