import { Module } from '@nestjs/common';
import { CreateCategoryUseCase } from './application/create-category.use-case.js';
import { DeleteCategoryUseCase } from './application/delete-category.use-case.js';
import { FindCategoryUseCase } from './application/find-category.use-case.js';
import { UpdateCategoryUseCase } from './application/update-category.use-case.js';
import { CATEGORY_PORT } from './domain/category.port.js';
import { DrizzleCategoryAdapter } from './infrastructure/adapters/drizzle-category.adapter.js';
import { CategoryController } from './infrastructure/http/category.controller.js';

@Module({
  controllers: [CategoryController],
  providers: [
    CreateCategoryUseCase,
    FindCategoryUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
    {
      provide: CATEGORY_PORT,
      useClass: DrizzleCategoryAdapter,
    },
  ],
  exports: [CATEGORY_PORT],
})
export class CategoryModule {}
