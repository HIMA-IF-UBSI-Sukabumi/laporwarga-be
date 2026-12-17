import type { AdminReport, PublicReport } from '../domain/report.entity.js';
import { ReportNotFoundError } from '../domain/report.error.js';
import type { ReportPort } from '../domain/report.port.js';
import { GetReportDetailUseCase } from './get-report-detail.use-case.js';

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

  it('returns report for owner regardless of status', async () => {
    const report = {
      id: 'rep-1',
      status: 'menunggu_verifikasi',
    } as PublicReport;
    const findByIdForOwnerMock = vi.fn().mockResolvedValue(report);
    const reportPort = createMockReportPort({
      findByIdForOwner: findByIdForOwnerMock,
    });
    const useCase = new GetReportDetailUseCase(reportPort);

    const result = await useCase.forOwner('rep-1', 'user-1');

    expect(findByIdForOwnerMock).toHaveBeenCalledWith('rep-1', 'user-1');
    expect(result).toBe(report);
  });

  it('throws ReportNotFoundError when owner report is not found', async () => {
    const reportPort = createMockReportPort({
      findByIdForOwner: vi.fn().mockResolvedValue(undefined),
    });
    const useCase = new GetReportDetailUseCase(reportPort);

    await expect(useCase.forOwner('rep-1', 'user-1')).rejects.toThrow(
      ReportNotFoundError,
    );
  });

  it('returns admin report detail regardless of status', async () => {
    const report = {
      id: 'rep-1',
      status: 'menunggu_verifikasi',
      reporterName: 'Budi',
    } as AdminReport;
    const findAdminReportByIdMock = vi.fn().mockResolvedValue(report);
    const reportPort = createMockReportPort({
      findAdminReportById: findAdminReportByIdMock,
    });
    const useCase = new GetReportDetailUseCase(reportPort);

    const result = await useCase.forAdmin('rep-1');

    expect(findAdminReportByIdMock).toHaveBeenCalledWith('rep-1');
    expect(result).toBe(report);
  });

  it('throws ReportNotFoundError when admin report is not found', async () => {
    const reportPort = createMockReportPort({
      findAdminReportById: vi.fn().mockResolvedValue(undefined),
    });
    const useCase = new GetReportDetailUseCase(reportPort);

    await expect(useCase.forAdmin('missing-id')).rejects.toThrow(
      ReportNotFoundError,
    );
  });
});
