import { Inject, Injectable } from '@nestjs/common';
import type { HealthStatus } from '../domain/health-status.js';
import { HEALTH_PORT, type HealthPort } from '../domain/health.port.js';

@Injectable()
export class CheckHealthUseCase {
  constructor(
    @Inject(HEALTH_PORT)
    private readonly healthPort: HealthPort,
  ) {}

  execute(): Promise<HealthStatus> {
    return this.healthPort.check();
  }
}
