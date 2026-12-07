import {
  DomainError,
  NotFoundDomainError,
} from '../../../shared/domain/domain-error.js';

export class ReportNotFoundError extends NotFoundDomainError {
  constructor() {
    super('Laporan tidak ditemukan.', 'REPORT_NOT_FOUND');
  }
}

export class ReportCategoryNotFoundError extends DomainError {
  constructor() {
    super('Kategori laporan tidak valid.', 'INVALID_CATEGORY', 400);
  }
}

export class RejectionReasonRequiredError extends DomainError {
  constructor() {
    super(
      'Alasan penolakan wajib diisi saat menolak laporan.',
      'REJECTION_REASON_REQUIRED',
      400,
    );
  }
}

export class InvalidPhotoUploadError extends DomainError {
  constructor(
    message = 'Foto bukti wajib diunggah (JPG/PNG/WEBP, maks 5 MB).',
  ) {
    super(message, 'INVALID_PHOTO', 400);
  }
}
