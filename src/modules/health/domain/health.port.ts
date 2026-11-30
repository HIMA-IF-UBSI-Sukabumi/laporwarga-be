import type { HealthStatus } from './health-status.js';

export const HEALTH_PORT = Symbol('HEALTH_PORT');

/**
 * Outbound port for querying runtime health status.
 */
export interface HealthPort {
  check(): Promise<HealthStatus>;
}
