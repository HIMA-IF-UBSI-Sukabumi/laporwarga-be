import { DomainError } from '../../../shared/domain/domain-error.js';

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super(
      'Email atau kata sandi yang Anda masukkan tidak sesuai.',
      'AUTH_INVALID_CREDENTIALS',
      401,
    );
  }
}
