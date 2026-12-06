import { Body, Controller, Get, HttpCode, Param, Post, Query, UseGuards, UsePipes } from "@nestjs/common";
import { FindCategoryUseCase } from "../../application/find-category.use-case.js";
import { ZodValidationPipe } from "../../../../shared/infrastructure/http/zod-validation.pipe.js";
import { Public } from "@nestjs/authentication";
import { type PaginationQueryDto, paginationQuerySchema } from "../../../../shared/infrastructure/http/pagination.schema.js";
import { PaginatedResult } from "../../../../shared/domain/pagination.js";
import { Category, type CreateCategoryInput } from "../../domain/category.entity.js";
import { RolesGuard } from "../../../../shared/infrastructure/http/roles.guard.js";
import { Roles } from "../../../../shared/infrastructure/http/roles.decorator.js";
import { CreateCategoryUseCase } from "../../application/create-category.use-case.js";
import { CreateCategorySchema, type CreateCategoryDTO } from "./category.schema.js";

@Controller('category')
@UseGuards(RolesGuard)
export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly findCategoryUseCase: FindCategoryUseCase,
  ) { }

  @Post()
  @HttpCode(201)
  @Roles('admin')
  @UsePipes(new ZodValidationPipe(CreateCategorySchema))
  async createCategory(@Body() body: CreateCategoryDTO): Promise<Category> {
    return this.createCategoryUseCase.execute(body)
  }

  @Get()
  @HttpCode(200)
  @Public()
  async findAllCategory(
    @Query(new ZodValidationPipe(paginationQuerySchema)) query: PaginationQueryDto
  ): Promise<PaginatedResult<Category>> {
    return this.findCategoryUseCase.findAll(query)
  }

  @Get(':slug')
  @HttpCode(200)
  @Public()
  async findCategoryBySlug(
    @Param('slug') slug: string
  ): Promise<Category | undefined> {
    return this.findCategoryUseCase.findBySlug(slug)
  }
}
