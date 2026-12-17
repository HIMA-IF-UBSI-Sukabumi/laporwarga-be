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
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { zodToSwaggerSchema } from '../../../../shared/infrastructure/http/swagger-zod.js';
import type { PaginatedResult } from '../../../../shared/domain/pagination.js';
import { Roles } from '../../../../shared/infrastructure/http/roles.decorator.js';
import { RolesGuard } from '../../../../shared/infrastructure/http/roles.guard.js';
import { ZodValidationPipe } from '../../../../shared/infrastructure/http/zod-validation.pipe.js';
import type { PublicUser } from '../../../users/domain/user.entity.js';
import { GetAdminActivitiesUseCase } from '../../application/get-admin-activities.use-case.js';
import { GetAdminReportsUseCase } from '../../application/get-admin-reports.use-case.js';
import { GetReportDetailUseCase } from '../../application/get-report-detail.use-case.js';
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
    private readonly getReportDetailUseCase: GetReportDetailUseCase,
    private readonly moderateReportUseCase: ModerateReportUseCase,
    private readonly getAdminActivitiesUseCase: GetAdminActivitiesUseCase,
  ) {}

  @ApiOperation({ summary: 'Daftar semua laporan untuk admin' })
  @Get('reports')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'area', required: false, type: String })
  findAll(
    @Query(new ZodValidationPipe(reportFilterQuerySchema))
    query: ReportFilterQueryDto,
  ): Promise<PaginatedResult<AdminReport> & { counts: AdminReportCounts }> {
    return this.getAdminReportsUseCase.execute(query);
  }

  @ApiOperation({ summary: 'Detail laporan untuk admin (semua status)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Get('reports/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AdminReport> {
    return this.getReportDetailUseCase.forAdmin(id);
  }

  @ApiOperation({ summary: 'Moderasi status laporan (Admin)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Patch('reports/:id/moderate')
  @ApiBody({ schema: zodToSwaggerSchema(moderateReportSchema) })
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

  @ApiOperation({ summary: 'Riwayat aktivitas moderasi admin' })
  @Get('activities')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  activities(
    @Query(new ZodValidationPipe(adminActivitiesQuerySchema))
    query: AdminActivitiesQueryDto,
  ): Promise<AdminActivityItem[]> {
    return this.getAdminActivitiesUseCase.execute(query.limit);
  }
}
