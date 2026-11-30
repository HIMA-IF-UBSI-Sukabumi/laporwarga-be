export const HEALTH_PORT = Symbol('HEALTH_PORT');
export const DATABASE_HEALTH_PORT = Symbol('DATABASE_HEALTH_PORT');

export interface SystemHealth {
  uptimeSeconds: number;
  timestamp: string;
}

/**
 * Outbound port for querying runtime health status.
 */
export interface HealthPort {
  check(): Promise<SystemHealth>;
}

export interface DatabaseHealthPort {
  ping(): Promise<boolean>;
}
