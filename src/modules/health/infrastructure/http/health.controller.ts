import { Controller, Get } from '@nestjs/common';
import { CheckHealthUseCase } from '../../application/check-health.use-case.js';
import type { HealthStatus } from '../../domain/health-status.js';

/**
 * Inbound HTTP adapter for health checks.
 */
@Controller('health')
export class HealthController {
  constructor(private readonly checkHealth: CheckHealthUseCase) {}

  @Get()
  check(): Promise<HealthStatus> {
    return this.checkHealth.execute();
  }
}
