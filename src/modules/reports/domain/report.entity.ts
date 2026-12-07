export type ReportStatus =
  | 'menunggu_verifikasi'
  | 'diverifikasi'
  | 'sedang_diproses'
  | 'selesai'
  | 'ditolak';

export interface ReportTimelineEntry {
  time: string;
  note: string;
}

export type ReportTimelineMap = Partial<
  Record<ReportStatus, ReportTimelineEntry | null>
>;

export interface ReportAdminResponse {
  responder: string;
  updatedAt: string;
  message: string;
}

export interface PublicReport {
  id: string;
  code: string;
  reportNumber: string;
  isDummy: boolean;
  isPublicModerated: boolean;
  title: string;
  category: string;
  categorySlug: string;
  area: string;
  location: string;
  date: string;
  reportedAt: string;
  status: ReportStatus;
  photo: string;
  photoAlt: string;
  summary: string;
  description: string;
  adminResponse: ReportAdminResponse | null;
  rejectionReason: string | null;
  timeline: ReportTimelineMap;
}

export interface AdminReport extends PublicReport {
  ownerId: string;
  reporterName: string;
  reporterEmail: string;
  coordinates: {
    latitude: number | null;
    longitude: number | null;
  };
}

export interface AdminReportCounts {
  total: number;
  pending: number;
  verified: number;
  processing: number;
  resolved: number;
  rejected: number;
}

export interface AdminReportsResult {
  reports: AdminReport[];
  counts: AdminReportCounts;
}

export interface ReportCategorySummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  count: number;
}

export interface ReportStats {
  total: number;
  processing: number;
  resolved: number;
  byCategory: ReportCategorySummary[];
}

export interface AdminActivityItem {
  id: string;
  reportId: string;
  reportNumber: string;
  actionLabel: string;
  note: string;
  timestamp: string;
  badgeStatus: ReportStatus;
}
