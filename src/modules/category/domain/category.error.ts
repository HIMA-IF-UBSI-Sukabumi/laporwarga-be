import {
  ConflictDomainError,
  NotFoundDomainError,
} from '../../../shared/domain/domain-error.js';

export class CategoryNotFoundError extends NotFoundDomainError {
  constructor() {
    super('Kategori tidak ditemukan.', 'CATEGORY_NOT_FOUND');
  }
}

export class CategorySlugAlreadyExistsError extends ConflictDomainError {
  constructor() {
    super('Slug kategori sudah digunakan.', 'CATEGORY_SLUG_EXISTS');
  }
}

export class CategoryInUseError extends ConflictDomainError {
  constructor() {
    super(
      'Kategori tidak dapat dihapus karena masih digunakan oleh laporan.',
      'CATEGORY_IN_USE',
    );
  }
}
