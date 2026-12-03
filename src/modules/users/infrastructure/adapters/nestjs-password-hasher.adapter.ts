import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { UserPasswordHasherPort } from '../../domain/user.port.js';

@Injectable()
export class NestjsUserPasswordHasherAdapter implements UserPasswordHasherPort {
  constructor(private readonly passwordHasher: PasswordHasher) {}

  hash(password: string): Promise<string> {
    return this.passwordHasher.hash(password);
  }
}
