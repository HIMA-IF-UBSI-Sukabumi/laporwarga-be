import { Inject, Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../shared/domain/pagination.js';
import type {
  AdminReport,
  AdminReportCounts,
} from '../domain/report.entity.js';
import {
  type PublicReportFilter,
  REPORT_PORT,
  type ReportPort,
} from '../domain/report.port.js';

@Injectable()
export class GetAdminReportsUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  execute(
    filter: PublicReportFilter,
  ): Promise<PaginatedResult<AdminReport> & { counts: AdminReportCounts }> {
    return this.reportPort.findAdminReports(filter);
  }
}
