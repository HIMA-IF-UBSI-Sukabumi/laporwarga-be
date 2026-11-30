import { Test } from '@nestjs/testing';
import { CheckHealthUseCase } from '../../application/check-health.use-case.js';
import type { HealthStatus } from '../../domain/health-status.js';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('delegates health check to CheckHealthUseCase', async () => {
    const expected: HealthStatus = {
      status: 'ok',
      uptimeSeconds: 10,
      timestamp: '2026-11-30T00:00:00.000Z',
      checks: { database: 'up' },
    };
    const executeMock = vi.fn().mockResolvedValue(expected);

    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: CheckHealthUseCase,
          useValue: { execute: executeMock },
        },
      ],
    }).compile();

    const controller = moduleRef.get(HealthController);

    await expect(controller.check()).resolves.toEqual(expected);
    expect(executeMock).toHaveBeenCalledOnce();
  });
});
