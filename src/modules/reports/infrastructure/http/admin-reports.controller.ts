import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { PaginatedResult } from '../../../../shared/domain/pagination.js';
import { Roles } from '../../../../shared/infrastructure/http/roles.decorator.js';
import { RolesGuard } from '../../../../shared/infrastructure/http/roles.guard.js';
import { ZodValidationPipe } from '../../../../shared/infrastructure/http/zod-validation.pipe.js';
import type { PublicUser } from '../../../users/domain/user.entity.js';
import { GetAdminActivitiesUseCase } from '../../application/get-admin-activities.use-case.js';
import { GetAdminReportsUseCase } from '../../application/get-admin-reports.use-case.js';
import { ModerateReportUseCase } from '../../application/moderate-report.use-case.js';
import type {
  AdminActivityItem,
  AdminReport,
  AdminReportCounts,
  PublicReport,
} from '../../domain/report.entity.js';
import {
  type AdminActivitiesQueryDto,
  adminActivitiesQuerySchema,
  type ModerateReportDto,
  moderateReportSchema,
  type ReportFilterQueryDto,
  reportFilterQuerySchema,
} from './report.schemas.js';

@ApiTags('Admin Reports')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(RolesGuard)
@Roles('admin')
export class AdminReportsController {
  constructor(
    private readonly getAdminReportsUseCase: GetAdminReportsUseCase,
    private readonly moderateReportUseCase: ModerateReportUseCase,
    private readonly getAdminActivitiesUseCase: GetAdminActivitiesUseCase,
  ) {}

  @Get('reports')
  findAll(
    @Query(new ZodValidationPipe(reportFilterQuerySchema))
    query: ReportFilterQueryDto,
  ): Promise<PaginatedResult<AdminReport> & { counts: AdminReportCounts }> {
    return this.getAdminReportsUseCase.execute(query);
  }

  @Patch('reports/:id/moderate')
  moderate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() admin: PublicUser,
    @Body(new ZodValidationPipe(moderateReportSchema)) body: ModerateReportDto,
  ): Promise<PublicReport> {
    return this.moderateReportUseCase.execute({
      reportId: id,
      adminId: admin.id,
      nextStatus: body.nextStatus,
      adminNote: body.adminNote,
      rejectionReason: body.rejectionReason,
    });
  }

  @Get('activities')
  activities(
    @Query(new ZodValidationPipe(adminActivitiesQuerySchema))
    query: AdminActivitiesQueryDto,
  ): Promise<AdminActivityItem[]> {
    return this.getAdminActivitiesUseCase.execute(query.limit);
  }
}
