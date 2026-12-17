import {
  InvalidPhotoUploadError,
  ReportCategoryNotFoundError,
} from '../domain/report.error.js';
import type { FileStoragePort, ReportPort } from '../domain/report.port.js';
import { CreateReportUseCase } from './create-report.use-case.js';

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

describe('CreateReportUseCase', () => {
  it('throws InvalidPhotoUploadError when photo is missing', async () => {
    const useCase = new CreateReportUseCase(createMockReportPort(), {
      saveReportPhoto: vi.fn(),
    });

    await expect(
      useCase.execute({
        userId: 'u1',
        title: 'Jalan berlubang di depan sekolah',
        categorySlug: 'jalan-rusak',
        description: 'Lubang cukup dalam dan berbahaya bagi pengendara motor.',
        address: 'Jl. Ahmad Yani No. 10, Sukabumi',
        latitude: -6.92,
        longitude: 106.92,
      }),
    ).rejects.toThrow(InvalidPhotoUploadError);
  });

  it('throws ReportCategoryNotFoundError when category slug is unknown', async () => {
    const reportPort = createMockReportPort({
      findCategoryIdBySlug: vi.fn().mockResolvedValue(undefined),
    });
    const fileStorage: FileStoragePort = { saveReportPhoto: vi.fn() };
    const useCase = new CreateReportUseCase(reportPort, fileStorage);

    await expect(
      useCase.execute({
        userId: 'u1',
        title: 'Jalan berlubang di depan sekolah',
        categorySlug: 'tidak-ada',
        description: 'Lubang cukup dalam dan berbahaya bagi pengendara motor.',
        address: 'Jl. Ahmad Yani No. 10, Sukabumi',
        latitude: -6.92,
        longitude: 106.92,
        photo: {
          buffer: Buffer.from('img'),
          originalname: 'foto.jpg',
          mimetype: 'image/jpeg',
          size: 1024,
        },
      }),
    ).rejects.toThrow(ReportCategoryNotFoundError);
  });

  it('saves photo and creates report with derived area', async () => {
    const createMock = vi.fn().mockResolvedValue({ id: 'rep-1' });
    const reportPort = createMockReportPort({
      findCategoryIdBySlug: vi.fn().mockResolvedValue('cat-1'),
      create: createMock,
    });
    const savePhotoMock = vi.fn().mockResolvedValue('/uploads/reports/abc.jpg');
    const useCase = new CreateReportUseCase(reportPort, {
      saveReportPhoto: savePhotoMock,
    });

    await useCase.execute({
      userId: 'u1',
      title: 'Jalan berlubang di depan sekolah',
      categorySlug: 'jalan-rusak',
      description: 'Lubang cukup dalam dan berbahaya bagi pengendara motor.',
      address: 'Jl. Ahmad Yani No. 10, Cikole, Sukabumi',
      latitude: -6.92,
      longitude: 106.92,
      photo: {
        buffer: Buffer.from('img'),
        originalname: 'foto.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
      },
    });

    expect(savePhotoMock).toHaveBeenCalledOnce();
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'u1',
        categoryId: 'cat-1',
        area: 'Sukabumi',
        photoUrl: '/uploads/reports/abc.jpg',
      }),
    );
  });
});
