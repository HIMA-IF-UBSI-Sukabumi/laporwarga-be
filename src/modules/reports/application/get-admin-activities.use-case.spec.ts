import type { AdminActivityItem } from '../domain/report.entity.js';
import type { ReportPort } from '../domain/report.port.js';
import { GetAdminActivitiesUseCase } from './get-admin-activities.use-case.js';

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

describe('GetAdminActivitiesUseCase', () => {
  it('delegates to reportPort.findAdminActivities with default limit 20', async () => {
    const activities = [{ id: 'act-1' }] as unknown as AdminActivityItem[];
    const findAdminActivitiesMock = vi.fn().mockResolvedValue(activities);
    const reportPort = createMockReportPort({
      findAdminActivities: findAdminActivitiesMock,
    });
    const useCase = new GetAdminActivitiesUseCase(reportPort);

    const result = await useCase.execute();

    expect(findAdminActivitiesMock).toHaveBeenCalledWith(20);
    expect(result).toBe(activities);
  });

  it('passes custom limit to reportPort.findAdminActivities', async () => {
    const findAdminActivitiesMock = vi.fn().mockResolvedValue([]);
    const reportPort = createMockReportPort({
      findAdminActivities: findAdminActivitiesMock,
    });
    const useCase = new GetAdminActivitiesUseCase(reportPort);

    await useCase.execute(5);

    expect(findAdminActivitiesMock).toHaveBeenCalledWith(5);
  });
});
