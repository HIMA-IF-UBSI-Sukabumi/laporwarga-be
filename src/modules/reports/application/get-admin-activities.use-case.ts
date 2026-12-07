import { Inject, Injectable } from '@nestjs/common';
import type { AdminActivityItem } from '../domain/report.entity.js';
import { REPORT_PORT, type ReportPort } from '../domain/report.port.js';

@Injectable()
export class GetAdminActivitiesUseCase {
  constructor(@Inject(REPORT_PORT) private readonly reportPort: ReportPort) {}

  execute(limit = 20): Promise<AdminActivityItem[]> {
    return this.reportPort.findAdminActivities(limit);
  }
}
