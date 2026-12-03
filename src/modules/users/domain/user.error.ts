import {
  ConflictDomainError,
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

export class UserNotFoundError extends NotFoundDomainError {
  constructor() {
    super('Pengguna tidak ditemukan.', 'USER_NOT_FOUND');
  }
}
