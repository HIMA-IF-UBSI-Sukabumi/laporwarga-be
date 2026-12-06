import { Module } from "@nestjs/common";
import { CategoryController } from "./infrastructure/http/category.controller.js";
import { FindCategoryUseCase } from "./application/find-category.use-case.js";
import { CATEGORY_PORT } from "./domain/category.port.js";
import { DrizzleCategoryAdapter } from "./infrastructure/adapters/drizzle-category.adapter.js";

@Module({
  controllers: [CategoryController],
  providers: [
    FindCategoryUseCase,
    {
      provide: CATEGORY_PORT,
      useClass: DrizzleCategoryAdapter
    }
  ],
  exports: [CATEGORY_PORT]
})
export class CategoryModule {}