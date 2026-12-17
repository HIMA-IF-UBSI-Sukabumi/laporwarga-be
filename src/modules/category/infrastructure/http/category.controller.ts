import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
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
import {
  type PaginationQueryDto,
  paginationQuerySchema,
} from '../../../../shared/infrastructure/http/pagination.schema.js';
import { Roles } from '../../../../shared/infrastructure/http/roles.decorator.js';
import { RolesGuard } from '../../../../shared/infrastructure/http/roles.guard.js';
import { ZodValidationPipe } from '../../../../shared/infrastructure/http/zod-validation.pipe.js';
import { CreateCategoryUseCase } from '../../application/create-category.use-case.js';
import { DeleteCategoryUseCase } from '../../application/delete-category.use-case.js';
import { FindCategoryUseCase } from '../../application/find-category.use-case.js';
import { UpdateCategoryUseCase } from '../../application/update-category.use-case.js';
import type { Category } from '../../domain/category.entity.js';
import {
  type CreateCategoryDTO,
  CreateCategorySchema,
  type UpdateCategoryDTO,
  UpdateCategorySchema,
} from './category.schema.js';

@ApiTags('Categories')
@Controller('categories')
@UseGuards(RolesGuard)
export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly findCategoryUseCase: FindCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buat kategori baru (Admin)' })
  @Post()
  @HttpCode(201)
  @Roles('admin')
  @ApiBody({ schema: zodToSwaggerSchema(CreateCategorySchema) })
  @UsePipes(new ZodValidationPipe(CreateCategorySchema))
  createCategory(@Body() body: CreateCategoryDTO): Promise<Category> {
    return this.createCategoryUseCase.execute(body);
  }

  @ApiOperation({ summary: 'Daftar semua kategori' })
  @Get()
  @HttpCode(200)
  @Public()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAllCategory(
    @Query(new ZodValidationPipe(paginationQuerySchema))
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<Category>> {
    return this.findCategoryUseCase.findAll(query);
  }

  @ApiOperation({ summary: 'Detail kategori berdasarkan slug' })
  @ApiParam({ name: 'slug', type: String })
  @Get(':slug')
  @HttpCode(200)
  @Public()
  findCategoryBySlug(
    @Param('slug') slug: string,
  ): Promise<Category | undefined> {
    return this.findCategoryUseCase.findBySlug(slug);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Perbarui kategori (Admin)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Patch(':id')
  @HttpCode(200)
  @Roles('admin')
  @ApiBody({ schema: zodToSwaggerSchema(UpdateCategorySchema) })
  updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateCategorySchema)) body: UpdateCategoryDTO,
  ): Promise<Category> {
    return this.updateCategoryUseCase.execute(id, body);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus kategori (Admin)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Delete(':id')
  @HttpCode(200)
  @Roles('admin')
  deleteCategory(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ message: string }> {
    return this.deleteCategoryUseCase.execute(id);
  }
}
