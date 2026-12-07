import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable } from '@nestjs/common';
import { InvalidPhotoUploadError } from '../../domain/report.error.js';
import type {
  FileStoragePort,
  UploadedPhotoFile,
} from '../../domain/report.port.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

@Injectable()
export class LocalFileStorageAdapter implements FileStoragePort {
  async saveReportPhoto(file: UploadedPhotoFile): Promise<string> {
    const ext = MIME_TO_EXT[file.mimetype];
    if (!ext) {
      throw new InvalidPhotoUploadError(
        'Format foto harus JPG, PNG, atau WEBP.',
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new InvalidPhotoUploadError('Ukuran foto maksimal 5 MB.');
    }

    const dir = join(process.cwd(), 'uploads', 'reports');
    await mkdir(dir, { recursive: true });

    const filename = `${randomUUID()}${ext}`;
    await writeFile(join(dir, filename), file.buffer);

    return `/uploads/reports/${filename}`;
  }
}
