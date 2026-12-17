import {
  RejectionReasonRequiredError,
  ReportNotFoundError,
} from '../domain/report.error.js';
import type { ReportPort } from '../domain/report.port.js';
import { ModerateReportUseCase } from './moderate-report.use-case.js';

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

describe('ModerateReportUseCase', () => {
  it('requires rejectionReason when nextStatus is ditolak', async () => {
    const useCase = new ModerateReportUseCase(createMockReportPort());

    await expect(
      useCase.execute({
        reportId: 'rep-1',
        adminId: 'admin-1',
        nextStatus: 'ditolak',
        rejectionReason: '   ',
      }),
    ).rejects.toThrow(RejectionReasonRequiredError);
  });

  it('throws ReportNotFoundError when report does not exist', async () => {
    const useCase = new ModerateReportUseCase(
      createMockReportPort({ moderate: vi.fn().mockResolvedValue(undefined) }),
    );

    await expect(
      useCase.execute({
        reportId: 'missing',
        adminId: 'admin-1',
        nextStatus: 'diverifikasi',
        adminNote: 'Sudah diverifikasi.',
      }),
    ).rejects.toThrow(ReportNotFoundError);
  });
});
