import type { HealthPort } from '../domain/health.port.js';
import type { HealthStatus } from '../domain/health-status.js';
import { CheckHealthUseCase } from './check-health.use-case.js';

describe('CheckHealthUseCase', () => {
  it('returns health status from the outbound port', async () => {
    const expected: HealthStatus = {
      status: 'ok',
      uptimeSeconds: 42,
      timestamp: '2026-11-30T00:00:00.000Z',
    };
    const checkMock = vi.fn().mockResolvedValue(expected);
    const healthPort: HealthPort = {
      check: checkMock,
    };

    const useCase = new CheckHealthUseCase(healthPort);

    await expect(useCase.execute()).resolves.toEqual(expected);
    expect(checkMock).toHaveBeenCalledOnce();
  });
});
