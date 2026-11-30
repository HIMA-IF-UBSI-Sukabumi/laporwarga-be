import { Injectable } from '@nestjs/common';
import type { HealthPort, SystemHealth } from '../../domain/health.port.js';

/**
 * Outbound adapter that reads health metrics from the Node.js process.
 */
@Injectable()
export class SystemHealthAdapter implements HealthPort {
  async check(): Promise<SystemHealth> {
    return {
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
