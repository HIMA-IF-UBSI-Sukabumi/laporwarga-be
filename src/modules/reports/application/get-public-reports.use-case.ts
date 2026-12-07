import { Inject, Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../shared/domain/pagination.js';
import type { PublicReport } from '../domain/report.entity.js';
import {
  type PublicReportFilter,
  REPORT_PORT,
  type ReportPort,
} from '../domain/report.port.js';

@Injectable()
export class GetPublicReportsUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  execute(filter: PublicReportFilter): Promise<PaginatedResult<PublicReport>> {
    return this.reportPort.findPublic(filter);
  }
}
