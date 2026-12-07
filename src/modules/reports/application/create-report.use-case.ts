import { Inject, Injectable } from '@nestjs/common';
import type { PublicReport } from '../domain/report.entity.js';
import {
  InvalidPhotoUploadError,
  ReportCategoryNotFoundError,
} from '../domain/report.error.js';
import {
  FILE_STORAGE_PORT,
  type FileStoragePort,
  REPORT_PORT,
  type ReportPort,
  type UploadedPhotoFile,
} from '../domain/report.port.js';

export interface CreateReportCommand {
  userId: string;
  title: string;
  categorySlug: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  photo?: UploadedPhotoFile;
}

function deriveAreaFromAddress(address: string): string {
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : address.trim();
}

@Injectable()
export class CreateReportUseCase {
  constructor(
    @Inject(REPORT_PORT) private readonly reportPort: ReportPort,
    @Inject(FILE_STORAGE_PORT) private readonly fileStorage: FileStoragePort,
  ) {}

  async execute(command: CreateReportCommand): Promise<PublicReport> {
    if (!command.photo) {
      throw new InvalidPhotoUploadError();
    }

    const categoryId = await this.reportPort.findCategoryIdBySlug(
      command.categorySlug,
    );
    if (!categoryId) {
      throw new ReportCategoryNotFoundError();
    }

    const photoUrl = await this.fileStorage.saveReportPhoto(command.photo);
    const title = command.title.trim();
    const address = command.address.trim();

    return this.reportPort.create({
      userId: command.userId,
      categoryId,
      title,
      description: command.description.trim(),
      address,
      area: deriveAreaFromAddress(address),
      latitude: command.latitude,
      longitude: command.longitude,
      photoUrl,
      photoAlt: `Foto laporan ${title}`,
    });
  }
}
