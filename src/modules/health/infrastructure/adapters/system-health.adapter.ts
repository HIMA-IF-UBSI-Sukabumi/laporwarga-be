import { Injectable } from '@nestjs/common';
import type { HealthStatus } from '../../domain/health-status.js';
import type { HealthPort } from '../../domain/health.port.js';

/**
 * Outbound adapter that reads health metrics from the Node.js process.
 */
@Injectable()
export class SystemHealthAdapter implements HealthPort {
  async check(): Promise<HealthStatus> {
    return {
      status: 'ok',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
