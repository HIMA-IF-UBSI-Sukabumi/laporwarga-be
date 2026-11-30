import type { DatabaseHealthPort, HealthPort } from '../domain/health.port.js';
import { CheckHealthUseCase } from './check-health.use-case.js';

describe('CheckHealthUseCase', () => {
  it('returns status ok when database ping succeeds', async () => {
    const checkMock = vi.fn().mockResolvedValue({
      uptimeSeconds: 42,
      timestamp: '2026-11-30T00:00:00.000Z',
    });
    const pingMock = vi.fn().mockResolvedValue(true);

    const healthPort: HealthPort = { check: checkMock };
    const dbHealth: DatabaseHealthPort = { ping: pingMock };

    const useCase = new CheckHealthUseCase(healthPort, dbHealth);

    await expect(useCase.execute()).resolves.toEqual({
      status: 'ok',
      uptimeSeconds: 42,
      timestamp: '2026-11-30T00:00:00.000Z',
      checks: { database: 'up' },
    });
    expect(checkMock).toHaveBeenCalledOnce();
    expect(pingMock).toHaveBeenCalledOnce();
  });

  it('returns status degraded when database ping fails', async () => {
    const healthPort: HealthPort = {
      check: vi.fn().mockResolvedValue({
        uptimeSeconds: 42,
        timestamp: '2026-11-30T00:00:00.000Z',
      }),
    };
    const dbHealth: DatabaseHealthPort = {
      ping: vi.fn().mockResolvedValue(false),
    };

    const useCase = new CheckHealthUseCase(healthPort, dbHealth);

    await expect(useCase.execute()).resolves.toEqual({
      status: 'degraded',
      uptimeSeconds: 42,
      timestamp: '2026-11-30T00:00:00.000Z',
      checks: { database: 'down' },
    });
  });
});
