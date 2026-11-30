import { Module } from '@nestjs/common';
import { CheckHealthUseCase } from './application/check-health.use-case.js';
import { HEALTH_PORT } from './domain/health.port.js';
import { SystemHealthAdapter } from './infrastructure/adapters/system-health.adapter.js';
import { HealthController } from './infrastructure/http/health.controller.js';

@Module({
  controllers: [HealthController],
  providers: [
    CheckHealthUseCase,
    {
      provide: HEALTH_PORT,
      useClass: SystemHealthAdapter,
    },
  ],
})
export class HealthModule {}
