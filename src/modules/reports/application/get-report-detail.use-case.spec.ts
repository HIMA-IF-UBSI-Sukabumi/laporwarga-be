import type { PublicReport } from '../domain/report.entity.js';
import { ReportNotFoundError } from '../domain/report.error.js';
import type { ReportPort } from '../domain/report.port.js';
import { GetReportDetailUseCase } from './get-report-detail.use-case.js';

function createMockReportPort(overrides: Partial<ReportPort> = {}): ReportPort {
  return {
    findCategoryIdBySlug: vi.fn(),
    create: vi.fn(),
    findPublic: vi.fn(),
    findPublicById: vi.fn(),
    findByOwner: vi.fn(),
    getStats: vi.fn(),
    findAdminReports: vi.fn(),
    moderate: vi.fn(),
    findAdminActivities: vi.fn(),
    ...overrides,
  };
}

describe('GetReportDetailUseCase', () => {
  it('returns report when found', async () => {
    const report = { id: 'rep-1', title: 'Jalan Rusak' } as PublicReport;
    const findPublicByIdMock = vi.fn().mockResolvedValue(report);
    const reportPort = createMockReportPort({
      findPublicById: findPublicByIdMock,
    });
    const useCase = new GetReportDetailUseCase(reportPort);

    const result = await useCase.execute('rep-1');

    expect(findPublicByIdMock).toHaveBeenCalledWith('rep-1');
    expect(result).toBe(report);
  });

  it('throws ReportNotFoundError when report does not exist', async () => {
    const reportPort = createMockReportPort({
      findPublicById: vi.fn().mockResolvedValue(undefined),
    });
    const useCase = new GetReportDetailUseCase(reportPort);

    await expect(useCase.execute('missing-id')).rejects.toThrow(
      ReportNotFoundError,
    );
  });
});
