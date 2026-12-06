import { Controller, Get, HttpCode, Query, UseGuards, UsePipes } from "@nestjs/common";
import { FindCategoryUseCase } from "../../application/find-category.use-case.js";
import { ZodValidationPipe } from "../../../../shared/infrastructure/http/zod-validation.pipe.js";
import { Public } from "@nestjs/authentication";
import { type PaginationQueryDto, paginationQuerySchema } from "../../../../shared/infrastructure/http/pagination.schema.js";
import { PaginatedResult } from "../../../../shared/domain/pagination.js";
import { Category } from "../../domain/category.entity.js";
import { RolesGuard } from "../../../../shared/infrastructure/http/roles.guard.js";

@Controller('category')
@UseGuards(RolesGuard)
export class CategoryController {
  constructor(
    private readonly findCategoryUseCase: FindCategoryUseCase,
  ) {}

  @Get()
  @HttpCode(200)
  @Public()
  async findAllCategory(
    @Query(new ZodValidationPipe(paginationQuerySchema)) query: PaginationQueryDto
  ): Promise<PaginatedResult<Category>> {
    return this.findCategoryUseCase.findAll(query)
  }
}
