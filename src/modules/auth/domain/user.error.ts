import {
  ConflictDomainError,
  DomainError,
  NotFoundDomainError,
} from '../../../shared/domain/domain-error.js';

export class EmailAlreadyExistsError extends ConflictDomainError {
  constructor() {
    super(
      'Alamat email ini sudah terdaftar. Silakan masuk atau gunakan email lain.',
      'EMAIL_ALREADY_EXISTS',
    );
  }
}

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super(
      'Email atau kata sandi yang Anda masukkan tidak sesuai.',
      'AUTH_INVALID_CREDENTIALS',
      401,
    );
  }
}

export class UserNotFoundError extends NotFoundDomainError {
  constructor() {
    super('Pengguna tidak ditemukan.', 'USER_NOT_FOUND');
  }
}
