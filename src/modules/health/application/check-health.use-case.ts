import { Inject, Injectable } from '@nestjs/common';
import type { HealthStatus } from '../domain/health-status.js';
import { DATABASE_HEALTH_PORT, type DatabaseHealthPort, HEALTH_PORT, type HealthPort } from '../domain/health.port.js';

@Injectable()
export class CheckHealthUseCase {
  constructor(
    @Inject(HEALTH_PORT)
    private readonly healthPort: HealthPort,
    @Inject(DATABASE_HEALTH_PORT)
    private readonly dbHealth: DatabaseHealthPort,
  ) {}

  async execute(): Promise<HealthStatus> {
    const [system, isDbUp] = await Promise.all([
      this.healthPort.check(),
      this.dbHealth.ping(),
    ]);

    return {
      status: isDbUp ? 'ok' : 'degraded',
      uptimeSeconds: system.uptimeSeconds,
      timestamp: system.timestamp,
      checks: {
        database: isDbUp ? 'up' : 'down',
      },
    };
  }
}
