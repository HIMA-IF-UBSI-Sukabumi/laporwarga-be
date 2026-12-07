import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { zodToSwaggerSchema } from '../../../../shared/infrastructure/http/swagger-zod.js';
import type { PaginatedResult } from '../../../../shared/domain/pagination.js';
import {
  type PaginationQueryDto,
  paginationQuerySchema,
} from '../../../../shared/infrastructure/http/pagination.schema.js';
import { ZodValidationPipe } from '../../../../shared/infrastructure/http/zod-validation.pipe.js';
import type { PublicUser } from '../../../users/domain/user.entity.js';
import { CreateReportUseCase } from '../../application/create-report.use-case.js';
import { GetMyReportsUseCase } from '../../application/get-my-reports.use-case.js';
import { GetPublicReportsUseCase } from '../../application/get-public-reports.use-case.js';
import { GetReportDetailUseCase } from '../../application/get-report-detail.use-case.js';
import { GetReportStatsUseCase } from '../../application/get-report-stats.use-case.js';
import type { PublicReport, ReportStats } from '../../domain/report.entity.js';
import type { UploadedPhotoFile } from '../../domain/report.port.js';
import {
  type CreateReportDto,
  createReportSchema,
  type ReportFilterQueryDto,
  reportFilterQuerySchema,
} from './report.schemas.js';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly createReportUseCase: CreateReportUseCase,
    private readonly getPublicReportsUseCase: GetPublicReportsUseCase,
    private readonly getReportDetailUseCase: GetReportDetailUseCase,
    private readonly getReportStatsUseCase: GetReportStatsUseCase,
    private readonly getMyReportsUseCase: GetMyReportsUseCase,
  ) {}

  @Public()
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'area', required: false, type: String })
  findPublic(
    @Query(new ZodValidationPipe(reportFilterQuerySchema))
    query: ReportFilterQueryDto,
  ): Promise<PaginatedResult<PublicReport>> {
    return this.getPublicReportsUseCase.execute(query);
  }

  @Public()
  @Get('stats')
  getStats(): Promise<ReportStats> {
    return this.getReportStatsUseCase.execute();
  }

  @ApiBearerAuth()
  @Get('my')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findMyReports(
    @CurrentUser() user: PublicUser,
    @Query(new ZodValidationPipe(paginationQuerySchema))
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<PublicReport>> {
    return this.getMyReportsUseCase.execute(user.id, query);
  }

  @Public()
  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<PublicReport> {
    return this.getReportDetailUseCase.execute(id);
  }

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      ...zodToSwaggerSchema(createReportSchema),
      properties: {
        ...zodToSwaggerSchema(createReportSchema).properties,
        photo: { type: 'string', format: 'binary' },
      },
      required: [
        ...(zodToSwaggerSchema(createReportSchema).required ?? []),
        'photo',
      ],
    },
  })
  @Post()
  @HttpCode(201)
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  create(
    @CurrentUser() user: PublicUser,
    @Body(new ZodValidationPipe(createReportSchema)) body: CreateReportDto,
    @UploadedFile() photo?: UploadedPhotoFile,
  ): Promise<PublicReport> {
    return this.createReportUseCase.execute({
      userId: user.id,
      title: body.title,
      categorySlug: body.category,
      description: body.description,
      address: body.address,
      latitude: body.latitude,
      longitude: body.longitude,
      photo,
    });
  }
}
