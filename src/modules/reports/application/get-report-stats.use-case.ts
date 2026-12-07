import { Inject, Injectable } from '@nestjs/common';
import type { ReportStats } from '../domain/report.entity.js';
import { REPORT_PORT, type ReportPort } from '../domain/report.port.js';

@Injectable()
export class GetReportStatsUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  execute(): Promise<ReportStats> {
    return this.reportPort.getStats();
  }
}
