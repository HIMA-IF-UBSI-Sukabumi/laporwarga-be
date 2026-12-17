import type { PublicReport } from '../domain/report.entity.js';
import type { PublicReportFilter, ReportPort } from '../domain/report.port.js';
import { GetPublicReportsUseCase } from './get-public-reports.use-case.js';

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

describe('GetPublicReportsUseCase', () => {
  it('delegates filter to reportPort.findPublic', async () => {
    const response = {
      data: [] as PublicReport[],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    };
    const findPublicMock = vi.fn().mockResolvedValue(response);
    const reportPort = createMockReportPort({
      findPublic: findPublicMock,
    });
    const useCase = new GetPublicReportsUseCase(reportPort);

    const filter: PublicReportFilter = {
      page: 1,
      limit: 10,
      category: 'jalan-rusak',
    };
    const result = await useCase.execute(filter);

    expect(findPublicMock).toHaveBeenCalledWith(filter);
    expect(result).toBe(response);
  });
});
