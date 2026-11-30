import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { HealthModule } from './modules/health/health.module.js';
import { DomainExceptionFilter } from './shared/infrastructure/http/domain-exception.filter.js';
import { DatabaseModule } from './shared/infrastructure/database/database.module.js';

@Module({
  imports: [HealthModule, DatabaseModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
  ],
})
export class AppModule {}
