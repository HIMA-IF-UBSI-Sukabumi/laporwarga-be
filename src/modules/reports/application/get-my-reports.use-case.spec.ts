import type { PublicReport } from '../domain/report.entity.js';
import type { ReportPort } from '../domain/report.port.js';
import { GetMyReportsUseCase } from './get-my-reports.use-case.js';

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

describe('GetMyReportsUseCase', () => {
  it('delegates userId and pagination query to reportPort.findByOwner', async () => {
    const response = {
      data: [] as PublicReport[],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    };
    const findByOwnerMock = vi.fn().mockResolvedValue(response);
    const reportPort = createMockReportPort({
      findByOwner: findByOwnerMock,
    });
    const useCase = new GetMyReportsUseCase(reportPort);

    const query = { page: 1, limit: 10 };
    const result = await useCase.execute('user-1', query);

    expect(findByOwnerMock).toHaveBeenCalledWith('user-1', query);
    expect(result).toBe(response);
  });
});
