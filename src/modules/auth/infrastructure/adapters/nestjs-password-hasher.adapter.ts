import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { PasswordHasherPort } from '../../domain/auth.port.js';

@Injectable()
export class NestjsPasswordHasherAdapter implements PasswordHasherPort {
  constructor(private readonly passwordHasher: PasswordHasher) {}

  hash(password: string): Promise<string> {
    return this.passwordHasher.hash(password);
  }

  verify(password: string, passwordHash?: string): Promise<boolean> {
    return this.passwordHasher.verify(password, passwordHash);
  }
}
