import type {
  PaginatedResult,
  PaginationQuery,
} from '../../../shared/domain/pagination.js';
import type {
  AdminActivityItem,
  AdminReport,
  AdminReportsResult,
  PublicReport,
  ReportStats,
  ReportStatus,
} from './report.entity.js';

export const REPORT_PORT = Symbol('REPORT_PORT');
export const FILE_STORAGE_PORT = Symbol('FILE_STORAGE_PORT');

export interface PublicReportFilter extends PaginationQuery {
  search?: string;
  category?: string;
  status?: ReportStatus;
  area?: string;
}

export interface CreateReportData {
  userId: string;
  categoryId: string;
  title: string;
  description: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  photoUrl: string;
  photoAlt: string;
}

export interface ModerateReportData {
  reportId: string;
  adminId: string;
  nextStatus: ReportStatus;
  adminNote?: string;
  rejectionReason?: string;
}

export interface UploadedPhotoFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface ReportPort {
  findCategoryIdBySlug(slug: string): Promise<string | undefined>;
  create(data: CreateReportData): Promise<PublicReport>;
  findPublic(filter: PublicReportFilter): Promise<PaginatedResult<PublicReport>>;
  findPublicById(id: string): Promise<PublicReport | undefined>;
  findByIdForOwner(id: string, userId: string): Promise<PublicReport | undefined>;
  findByOwner(
    userId: string,
    query: PaginationQuery,
    filter: PublicReportFilter
  ): Promise<PaginatedResult<PublicReport>>;
  getStats(): Promise<ReportStats>;
  findAdminReports(
    filter: PublicReportFilter,
  ): Promise<PaginatedResult<AdminReportsResult['reports'][number]> & { counts: AdminReportsResult['counts'] }>;
  findAdminReportById(id: string): Promise<AdminReport | undefined>;
  moderate(data: ModerateReportData): Promise<PublicReport | undefined>;
  findAdminActivities(limit: number): Promise<AdminActivityItem[]>;
}

export interface FileStoragePort {
  saveReportPhoto(file: UploadedPhotoFile): Promise<string>;
}
