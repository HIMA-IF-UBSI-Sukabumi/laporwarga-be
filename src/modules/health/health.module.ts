import { Module } from '@nestjs/common';
import { CheckHealthUseCase } from './application/check-health.use-case.js';
import { DATABASE_HEALTH_PORT, HEALTH_PORT } from './domain/health.port.js';
import { SystemHealthAdapter } from './infrastructure/adapters/system-health.adapter.js';
import { HealthController } from './infrastructure/http/health.controller.js';
import { DrizzleHealthAdapter } from './infrastructure/adapters/drizzle-health.adapter.js';

@Module({
  controllers: [HealthController],
  providers: [
    CheckHealthUseCase,
    {
      provide: HEALTH_PORT,
      useClass: SystemHealthAdapter,
    },
    {
      provide: DATABASE_HEALTH_PORT,
      useClass: DrizzleHealthAdapter,
    }
  ],
})
export class HealthModule {}
