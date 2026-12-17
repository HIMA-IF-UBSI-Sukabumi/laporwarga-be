import type {
  AdminReport,
  AdminReportCounts,
} from '../domain/report.entity.js';
import type { PublicReportFilter, ReportPort } from '../domain/report.port.js';
import { GetAdminReportsUseCase } from './get-admin-reports.use-case.js';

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

describe('GetAdminReportsUseCase', () => {
  it('delegates filter to reportPort.findAdminReports', async () => {
    const response = {
      data: [] as AdminReport[],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      counts: {
        all: 0,
        pending: 0,
        verified: 0,
        in_progress: 0,
        resolved: 0,
        rejected: 0,
      } as AdminReportCounts,
    };
    const findAdminReportsMock = vi.fn().mockResolvedValue(response);
    const reportPort = createMockReportPort({
      findAdminReports: findAdminReportsMock,
    });
    const useCase = new GetAdminReportsUseCase(reportPort);

    const filter: PublicReportFilter = { page: 1, limit: 10, status: 'pending' };
    const result = await useCase.execute(filter);

    expect(findAdminReportsMock).toHaveBeenCalledWith(filter);
    expect(result).toBe(response);
  });
});
