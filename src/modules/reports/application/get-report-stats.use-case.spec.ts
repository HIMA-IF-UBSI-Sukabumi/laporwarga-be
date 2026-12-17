import type { ReportStats } from '../domain/report.entity.js';
import type { ReportPort } from '../domain/report.port.js';
import { GetReportStatsUseCase } from './get-report-stats.use-case.js';

function createMockReportPort(overrides: Partial<ReportPort> = {}): ReportPort {
  return {
    findCategoryIdBySlug: vi.fn(),
    create: vi.fn(),
    findPublic: vi.fn(),
    findPublicById: vi.fn(),
    findByIdForOwner: vi.fn(),
    findByOwner: vi.fn(),
    getStats: vi.fn(),
    findAdminReports: vi.fn(),
    findAdminReportById: vi.fn(),
    moderate: vi.fn(),
    findAdminActivities: vi.fn(),
    ...overrides,
  };
}

describe('GetReportStatsUseCase', () => {
  it('delegates to reportPort.getStats', async () => {
    const stats = { total: 10, resolved: 4 } as unknown as ReportStats;
    const getStatsMock = vi.fn().mockResolvedValue(stats);
    const reportPort = createMockReportPort({
      getStats: getStatsMock,
    });
    const useCase = new GetReportStatsUseCase(reportPort);

    const result = await useCase.execute();

    expect(getStatsMock).toHaveBeenCalledTimes(1);
    expect(result).toBe(stats);
  });
});
