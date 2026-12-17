import { Inject, Injectable } from '@nestjs/common';
import type { AdminReport, PublicReport } from '../domain/report.entity.js';
import { ReportNotFoundError } from '../domain/report.error.js';
import { REPORT_PORT, type ReportPort } from '../domain/report.port.js';

@Injectable()
export class GetReportDetailUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  async execute(id: string): Promise<PublicReport> {
    const report = await this.reportPort.findPublicById(id);
    if (!report) {
      throw new ReportNotFoundError();
    }
    return report;
  }

  async forOwner(id: string, userId: string): Promise<PublicReport> {
    const report = await this.reportPort.findByIdForOwner(id, userId);
    if (!report) {
      throw new ReportNotFoundError();
    }
    return report;
  }

  async forAdmin(id: string): Promise<AdminReport> {
    const report = await this.reportPort.findAdminReportById(id);
    if (!report) {
      throw new ReportNotFoundError();
    }
    return report;
  }
}
