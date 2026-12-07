import { Inject, Injectable } from '@nestjs/common';
import type { PublicReport, ReportStatus } from '../domain/report.entity.js';
import {
  RejectionReasonRequiredError,
  ReportNotFoundError,
} from '../domain/report.error.js';
import { REPORT_PORT, type ReportPort } from '../domain/report.port.js';

export interface ModerateReportCommand {
  reportId: string;
  adminId: string;
  nextStatus: ReportStatus;
  adminNote?: string;
  rejectionReason?: string;
}

@Injectable()
export class ModerateReportUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  async execute(command: ModerateReportCommand): Promise<PublicReport> {
    const rejectionReason = command.rejectionReason?.trim();
    if (command.nextStatus === 'ditolak' && !rejectionReason) {
      throw new RejectionReasonRequiredError();
    }

    const updated = await this.reportPort.moderate({
      reportId: command.reportId,
      adminId: command.adminId,
      nextStatus: command.nextStatus,
      adminNote: command.adminNote?.trim(),
      rejectionReason,
    });

    if (!updated) {
      throw new ReportNotFoundError();
    }

    return updated;
  }
}
