import { Inject, Injectable } from '@nestjs/common';
import type {
  PaginatedResult,
  PaginationQuery,
} from '../../../shared/domain/pagination.js';
import type { PublicReport } from '../domain/report.entity.js';
import { PublicReportFilter, REPORT_PORT, type ReportPort } from '../domain/report.port.js';

@Injectable()
export class GetMyReportsUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  execute(
    userId: string,
    query: PaginationQuery,
    filter: PublicReportFilter,
  ): Promise<PaginatedResult<PublicReport>> {
    return this.reportPort.findByOwner(userId, query, filter);
  }
}
