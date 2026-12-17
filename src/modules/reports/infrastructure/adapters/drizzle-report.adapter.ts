import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  or,
  type SQL,
} from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  createPaginatedResult,
  getPaginationOffset,
  type PaginatedResult,
  type PaginationQuery,
} from '../../../../shared/domain/pagination.js';
import { categories } from '../../../../shared/infrastructure/database/schema/categories.schema.js';
import { reportUpdates } from '../../../../shared/infrastructure/database/schema/report-updates.schema.js';
import { reports } from '../../../../shared/infrastructure/database/schema/reports.schema.js';
import { users } from '../../../../shared/infrastructure/database/schema/users.schema.js';
import type {
  AdminActivityItem,
  AdminReport,
  AdminReportCounts,
  PublicReport,
  ReportAdminResponse,
  ReportStats,
  ReportStatus,
  ReportTimelineMap,
} from '../../domain/report.entity.js';
import type {
  CreateReportData,
  ModerateReportData,
  PublicReportFilter,
  ReportPort,
} from '../../domain/report.port.js';

const PUBLIC_STATUSES: ReportStatus[] = [
  'diverifikasi',
  'sedang_diproses',
  'selesai',
];

const STATUS_ACTION_LABELS: Record<ReportStatus, string> = {
  menunggu_verifikasi: 'Laporan masuk menunggu verifikasi',
  diverifikasi: 'Laporan diverifikasi admin',
  sedang_diproses: 'Laporan sedang diproses',
  selesai: 'Laporan selesai ditangani',
  ditolak: 'Laporan ditolak admin',
};

function formatDateLabel(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildSummary(description: string): string {
  return description.length > 140
    ? `${description.slice(0, 137)}...`
    : description;
}

interface ReportRowWithCategory {
  id: string;
  reportNumber: string;
  title: string;
  description: string;
  photoUrl: string | null;
  photoAlt: string | null;
  address: string;
  area: string | null;
  status: ReportStatus;
  isPublic: boolean;
  adminNote: string | null;
  rejectedReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  categoryName: string;
  categorySlug: string;
}

interface UpdateRow {
  reportId: string;
  newStatus: ReportStatus | null;
  note: string | null;
  createdAt: Date;
  adminName: string | null;
}

function buildTimelineAndAdminResponse(
  row: ReportRowWithCategory,
  updates: UpdateRow[],
): { timeline: ReportTimelineMap; adminResponse: ReportAdminResponse | null } {
  const timeline: ReportTimelineMap = {};
  let latestAdminUpdate: UpdateRow | undefined;

  for (const upd of updates) {
    if (upd.newStatus) {
      timeline[upd.newStatus] = {
        time: upd.createdAt.toISOString(),
        note: upd.note ?? STATUS_ACTION_LABELS[upd.newStatus],
      };
    }
    if (upd.adminName || (upd.newStatus && upd.newStatus !== 'menunggu_verifikasi')) {
      latestAdminUpdate = upd;
    }
  }

  const adminResponse: ReportAdminResponse | null =
    row.adminNote || latestAdminUpdate?.note
      ? {
          responder: latestAdminUpdate?.adminName ?? 'Admin LaporWarga',
          updatedAt: (latestAdminUpdate?.createdAt ?? row.updatedAt).toISOString(),
          message: row.adminNote ?? latestAdminUpdate?.note ?? '',
        }
      : null;

  return { timeline, adminResponse };
}

function mapToPublicReport(
  row: ReportRowWithCategory,
  updates: UpdateRow[],
): PublicReport {
  const { timeline, adminResponse } = buildTimelineAndAdminResponse(
    row,
    updates,
  );

  return {
    id: row.id,
    code: row.reportNumber,
    reportNumber: row.reportNumber,
    isDummy: false,
    isPublicModerated: row.isPublic,
    title: row.title,
    category: row.categoryName,
    categorySlug: row.categorySlug,
    area: row.area ?? row.address,
    location: row.address,
    date: formatDateLabel(row.createdAt),
    reportedAt: row.createdAt.toISOString(),
    status: row.status,
    photo: row.photoUrl ?? '',
    photoAlt: row.photoAlt ?? `Foto laporan ${row.title}`,
    summary: buildSummary(row.description),
    description: row.description,
    adminResponse,
    rejectionReason: row.rejectedReason,
    timeline,
  };
}

@Injectable()
export class DrizzleReportAdapter implements ReportPort {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findCategoryIdBySlug(slug: string): Promise<string | undefined> {
    const [found] = await this.db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);

    return found?.id;
  }

  async create(data: CreateReportData): Promise<PublicReport> {
    const reportNumber = `LW-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;

    const createdId = await this.db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(reports)
        .values({
          reportNumber,
          userId: data.userId,
          categoryId: data.categoryId,
          title: data.title,
          description: data.description,
          photoUrl: data.photoUrl,
          photoAlt: data.photoAlt,
          address: data.address,
          area: data.area,
          latitude: data.latitude,
          longitude: data.longitude,
          status: 'menunggu_verifikasi',
          isPublic: false,
        })
        .returning({ id: reports.id });

      await tx.insert(reportUpdates).values({
        reportId: inserted.id,
        oldStatus: null,
        newStatus: 'menunggu_verifikasi',
        note: 'Laporan diterima dan menunggu verifikasi admin.',
      });

      return inserted.id;
    });

    const report = await this.findByIdInternal(createdId);
    if (!report) {
      throw new Error('Failed to load newly created report');
    }
    return report;
  }

  async findPublic(
    filter: PublicReportFilter,
  ): Promise<PaginatedResult<PublicReport>> {
    const conditions: SQL[] = [eq(reports.isPublic, true)];
    this.appendFilterConditions(conditions, filter);
    const whereClause = and(...conditions);

    const [rows, [{ total }]] = await Promise.all([
      this.db
        .select(this.publicSelectFields())
        .from(reports)
        .innerJoin(categories, eq(reports.categoryId, categories.id))
        .where(whereClause)
        .orderBy(desc(reports.createdAt))
        .limit(filter.limit)
        .offset(getPaginationOffset(filter)),
      this.db
        .select({ total: count() })
        .from(reports)
        .innerJoin(categories, eq(reports.categoryId, categories.id))
        .where(whereClause),
    ]);

    const updatesMap = await this.loadUpdatesForReports(rows.map((r) => r.id));
    const data = rows.map((r) =>
      mapToPublicReport(r, updatesMap.get(r.id) ?? []),
    );

    return createPaginatedResult(data, Number(total), filter);
  }

  async findPublicById(id: string): Promise<PublicReport | undefined> {
    const [row] = await this.db
      .select(this.publicSelectFields())
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .where(and(eq(reports.id, id), eq(reports.isPublic, true)))
      .limit(1);

    if (!row) return undefined;
    const updatesMap = await this.loadUpdatesForReports([row.id]);
    return mapToPublicReport(row, updatesMap.get(row.id) ?? []);
  }

  async findByIdForOwner(
    id: string,
    userId: string,
  ): Promise<PublicReport | undefined> {
    const [row] = await this.db
      .select(this.publicSelectFields())
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .where(and(eq(reports.id, id), eq(reports.userId, userId)))
      .limit(1);

    if (!row) return undefined;
    const updatesMap = await this.loadUpdatesForReports([row.id]);
    return mapToPublicReport(row, updatesMap.get(row.id) ?? []);
  }

  async findByOwner(
    userId: string,
    query: PaginationQuery,
    filter: PublicReportFilter,
  ): Promise<PaginatedResult<PublicReport>> {
    const conditions: SQL[] = [eq(reports.userId, userId)];
    this.appendFilterConditions(conditions, filter);
    const whereClause = and(...conditions);

    const [rows, [{ total }]] = await Promise.all([
      this.db
        .select(this.publicSelectFields())
        .from(reports)
        .innerJoin(categories, eq(reports.categoryId, categories.id))
        .where(whereClause)
        .orderBy(desc(reports.createdAt))
        .limit(query.limit)
        .offset(getPaginationOffset(query)),
      this.db.select({ total: count() }).from(reports).where(whereClause),
    ]);

    const updatesMap = await this.loadUpdatesForReports(rows.map((r) => r.id));
    const data = rows.map((r) =>
      mapToPublicReport(r, updatesMap.get(r.id) ?? []),
    );

    return createPaginatedResult(data, Number(total), query);
  }

  async getStats(): Promise<ReportStats> {
    const [statusRows, categoryRows] = await Promise.all([
      this.db
        .select({
          status: reports.status,
          total: count(),
        })
        .from(reports)
        .groupBy(reports.status),
      this.db
        .select({
          id: categories.id,
          slug: categories.slug,
          name: categories.name,
          description: categories.description,
          total: count(reports.id),
        })
        .from(categories)
        .leftJoin(reports, eq(reports.categoryId, categories.id))
        .groupBy(categories.id),
    ]);

    let total = 0;
    let processing = 0;
    let resolved = 0;

    for (const row of statusRows) {
      const value = Number(row.total);
      total += value;
      if (row.status === 'sedang_diproses' || row.status === 'diverifikasi') {
        processing += value;
      } else if (row.status === 'selesai') {
        resolved += value;
      }
    }

    return {
      total,
      processing,
      resolved,
      byCategory: categoryRows.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description ?? '',
        count: Number(c.total),
      })),
    };
  }

  async findAdminReports(
    filter: PublicReportFilter,
  ): Promise<PaginatedResult<AdminReport> & { counts: AdminReportCounts }> {
    const conditions: SQL[] = [];
    this.appendFilterConditions(conditions, filter);
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ total }], statusGroups] = await Promise.all([
      this.db
        .select({
          ...this.publicSelectFields(),
          ownerId: reports.userId,
          latitude: reports.latitude,
          longitude: reports.longitude,
          reporterName: users.fullName,
          reporterEmail: users.email,
        })
        .from(reports)
        .innerJoin(categories, eq(reports.categoryId, categories.id))
        .innerJoin(users, eq(reports.userId, users.id))
        .where(whereClause)
        .orderBy(desc(reports.createdAt))
        .limit(filter.limit)
        .offset(getPaginationOffset(filter)),
      this.db
        .select({ total: count() })
        .from(reports)
        .innerJoin(categories, eq(reports.categoryId, categories.id))
        .where(whereClause),
      this.db
        .select({ status: reports.status, total: count() })
        .from(reports)
        .groupBy(reports.status),
    ]);

    const updatesMap = await this.loadUpdatesForReports(rows.map((r) => r.id));
    const data: AdminReport[] = rows.map((row) => ({
      ...mapToPublicReport(row, updatesMap.get(row.id) ?? []),
      ownerId: row.ownerId,
      reporterName: row.reporterName,
      reporterEmail: row.reporterEmail,
      coordinates: {
        latitude: row.latitude,
        longitude: row.longitude,
      },
    }));

    const counts: AdminReportCounts = {
      total: 0,
      pending: 0,
      verified: 0,
      processing: 0,
      resolved: 0,
      rejected: 0,
    };
    for (const grp of statusGroups) {
      const value = Number(grp.total);
      counts.total += value;
      if (grp.status === 'menunggu_verifikasi') counts.pending = value;
      else if (grp.status === 'diverifikasi') counts.verified = value;
      else if (grp.status === 'sedang_diproses') counts.processing = value;
      else if (grp.status === 'selesai') counts.resolved = value;
      else if (grp.status === 'ditolak') counts.rejected = value;
    }

    return {
      ...createPaginatedResult(data, Number(total), filter),
      counts,
    };
  }

  async findAdminReportById(id: string): Promise<AdminReport | undefined> {
    const [row] = await this.db
      .select({
        ...this.publicSelectFields(),
        ownerId: reports.userId,
        latitude: reports.latitude,
        longitude: reports.longitude,
        reporterName: users.fullName,
        reporterEmail: users.email,
      })
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .innerJoin(users, eq(reports.userId, users.id))
      .where(eq(reports.id, id))
      .limit(1);

    if (!row) return undefined;
    const updatesMap = await this.loadUpdatesForReports([row.id]);
    return {
      ...mapToPublicReport(row, updatesMap.get(row.id) ?? []),
      ownerId: row.ownerId,
      reporterName: row.reporterName,
      reporterEmail: row.reporterEmail,
      coordinates: {
        latitude: row.latitude,
        longitude: row.longitude,
      },
    };
  }

  async moderate(data: ModerateReportData): Promise<PublicReport | undefined> {
    const found = await this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: reports.id, status: reports.status })
        .from(reports)
        .where(eq(reports.id, data.reportId))
        .limit(1);

      if (!existing) return false;

      const isPublic = PUBLIC_STATUSES.includes(data.nextStatus);
      const note =
        data.nextStatus === 'ditolak'
          ? (data.rejectionReason ?? data.adminNote)
          : data.adminNote;

      await tx
        .update(reports)
        .set({
          status: data.nextStatus,
          isPublic,
          adminNote: data.adminNote ?? null,
          rejectedReason:
            data.nextStatus === 'ditolak'
              ? (data.rejectionReason ?? null)
              : null,
        })
        .where(eq(reports.id, data.reportId));

      await tx.insert(reportUpdates).values({
        reportId: data.reportId,
        adminId: data.adminId,
        oldStatus: existing.status,
        newStatus: data.nextStatus,
        note: note || STATUS_ACTION_LABELS[data.nextStatus],
      });

      return true;
    });

    if (!found) return undefined;
    return this.findByIdInternal(data.reportId);
  }

  async findAdminActivities(limit: number): Promise<AdminActivityItem[]> {
    const rows = await this.db
      .select({
        id: reportUpdates.id,
        reportId: reportUpdates.reportId,
        reportNumber: reports.reportNumber,
        newStatus: reportUpdates.newStatus,
        note: reportUpdates.note,
        createdAt: reportUpdates.createdAt,
      })
      .from(reportUpdates)
      .innerJoin(reports, eq(reportUpdates.reportId, reports.id))
      .orderBy(desc(reportUpdates.createdAt))
      .limit(limit);

    return rows.map((row) => {
      const status = row.newStatus ?? 'menunggu_verifikasi';
      return {
        id: row.id,
        reportId: row.reportId,
        reportNumber: row.reportNumber,
        actionLabel: STATUS_ACTION_LABELS[status],
        note: row.note ?? '',
        timestamp: row.createdAt.toISOString(),
        badgeStatus: status,
      };
    });
  }

  private async findByIdInternal(id: string): Promise<PublicReport | undefined> {
    const [row] = await this.db
      .select(this.publicSelectFields())
      .from(reports)
      .innerJoin(categories, eq(reports.categoryId, categories.id))
      .where(eq(reports.id, id))
      .limit(1);

    if (!row) return undefined;
    const updatesMap = await this.loadUpdatesForReports([row.id]);
    return mapToPublicReport(row, updatesMap.get(row.id) ?? []);
  }

  private publicSelectFields() {
    return {
      id: reports.id,
      reportNumber: reports.reportNumber,
      title: reports.title,
      description: reports.description,
      photoUrl: reports.photoUrl,
      photoAlt: reports.photoAlt,
      address: reports.address,
      area: reports.area,
      status: reports.status,
      isPublic: reports.isPublic,
      adminNote: reports.adminNote,
      rejectedReason: reports.rejectedReason,
      createdAt: reports.createdAt,
      updatedAt: reports.updatedAt,
      categoryName: categories.name,
      categorySlug: categories.slug,
    };
  }

  private appendFilterConditions(
    conditions: SQL[],
    filter: PublicReportFilter,
  ): void {
    if (filter.search) {
      const pattern = `%${filter.search}%`;
      const searchCond = or(
        ilike(reports.title, pattern),
        ilike(reports.description, pattern),
        ilike(reports.address, pattern),
        ilike(reports.reportNumber, pattern),
      );
      if (searchCond) conditions.push(searchCond);
    }
    if (filter.category) {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          filter.category,
        );
      if (isUuid) {
        conditions.push(eq(categories.id, filter.category));
      } else {
        const categoryCond = or(
          ilike(categories.slug, filter.category),
          ilike(categories.name, filter.category),
        );
        if (categoryCond) conditions.push(categoryCond);
      }
    }
    if (filter.status) {
      conditions.push(eq(reports.status, filter.status));
    }
    if (filter.area) {
      conditions.push(ilike(reports.area, `%${filter.area}%`));
    }
  }

  private async loadUpdatesForReports(
    reportIds: string[],
  ): Promise<Map<string, UpdateRow[]>> {
    const map = new Map<string, UpdateRow[]>();
    if (reportIds.length === 0) return map;

    const rows = await this.db
      .select({
        reportId: reportUpdates.reportId,
        newStatus: reportUpdates.newStatus,
        note: reportUpdates.note,
        createdAt: reportUpdates.createdAt,
        adminName: users.fullName,
      })
      .from(reportUpdates)
      .leftJoin(users, eq(reportUpdates.adminId, users.id))
      .where(inArray(reportUpdates.reportId, reportIds))
      .orderBy(asc(reportUpdates.createdAt));

    for (const row of rows) {
      const list = map.get(row.reportId) ?? [];
      list.push(row);
      map.set(row.reportId, list);
    }

    return map;
  }
}
