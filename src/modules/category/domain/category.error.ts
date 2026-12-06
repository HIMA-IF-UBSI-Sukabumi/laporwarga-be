import {
  NotFoundDomainError,
} from '../../../shared/domain/domain-error.js';

export class CategoryNotFoundError extends NotFoundDomainError {
  constructor() {
    super('Kategori tidak ditemukan.', 'CATEGORY_NOT_FOUND');
  }
}
