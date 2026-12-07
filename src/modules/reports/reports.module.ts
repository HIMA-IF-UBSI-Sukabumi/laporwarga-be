import { Module } from '@nestjs/common';
import { CreateReportUseCase } from './application/create-report.use-case.js';
import { GetAdminActivitiesUseCase } from './application/get-admin-activities.use-case.js';
import { GetAdminReportsUseCase } from './application/get-admin-reports.use-case.js';
import { GetMyReportsUseCase } from './application/get-my-reports.use-case.js';
import { GetPublicReportsUseCase } from './application/get-public-reports.use-case.js';
import { GetReportDetailUseCase } from './application/get-report-detail.use-case.js';
import { GetReportStatsUseCase } from './application/get-report-stats.use-case.js';
import { ModerateReportUseCase } from './application/moderate-report.use-case.js';
import { FILE_STORAGE_PORT, REPORT_PORT } from './domain/report.port.js';
import { DrizzleReportAdapter } from './infrastructure/adapters/drizzle-report.adapter.js';
import { LocalFileStorageAdapter } from './infrastructure/adapters/local-file-storage.adapter.js';
import { AdminReportsController } from './infrastructure/http/admin-reports.controller.js';
import { ReportsController } from './infrastructure/http/reports.controller.js';

@Module({
  controllers: [ReportsController, AdminReportsController],
  providers: [
    CreateReportUseCase,
    GetPublicReportsUseCase,
    GetReportDetailUseCase,
    GetReportStatsUseCase,
    GetMyReportsUseCase,
    GetAdminReportsUseCase,
    ModerateReportUseCase,
    GetAdminActivitiesUseCase,
    {
      provide: REPORT_PORT,
      useClass: DrizzleReportAdapter,
    },
    {
      provide: FILE_STORAGE_PORT,
      useClass: LocalFileStorageAdapter,
    },
  ],
})
export class ReportsModule {}
