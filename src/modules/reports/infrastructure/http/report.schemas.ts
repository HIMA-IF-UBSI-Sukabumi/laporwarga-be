import { z } from 'zod';
import { paginationQuerySchema } from '../../../../shared/infrastructure/http/pagination.schema.js';

export const REPORT_STATUS_VALUES = [
  'menunggu_verifikasi',
  'diverifikasi',
  'sedang_diproses',
  'selesai',
  'ditolak',
] as const;

export const reportFilterQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  status: z.enum(REPORT_STATUS_VALUES).optional(),
  area: z.string().trim().optional(),
});

export const createReportSchema = z.object({
  title: z
    .string({ message: 'Judul laporan wajib diisi.' })
    .trim()
    .min(10, 'Judul laporan minimal 10 karakter.')
    .max(120, 'Judul laporan maksimal 120 karakter.'),
  category: z
    .string({ message: 'Kategori laporan wajib dipilih.' })
    .trim()
    .min(1, 'Kategori laporan wajib dipilih.'),
  description: z
    .string({ message: 'Deskripsi laporan wajib diisi.' })
    .trim()
    .min(20, 'Deskripsi laporan minimal 20 karakter.'),
  address: z
    .string({ message: 'Alamat lokasi wajib diisi.' })
    .trim()
    .min(8, 'Alamat lokasi minimal 8 karakter.'),
  latitude: z.coerce
    .number({ message: 'Latitude harus berupa angka.' })
    .min(-90, 'Latitude minimal -90.')
    .max(90, 'Latitude maksimal 90.'),
  longitude: z.coerce
    .number({ message: 'Longitude harus berupa angka.' })
    .min(-180, 'Longitude minimal -180.')
    .max(180, 'Longitude maksimal 180.'),
});

export const moderateReportSchema = z
  .object({
    nextStatus: z.enum(REPORT_STATUS_VALUES, {
      message: 'Status laporan tidak valid.',
    }),
    adminNote: z.string().trim().optional(),
    rejectionReason: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.nextStatus === 'ditolak' &&
      (!data.rejectionReason || data.rejectionReason.length < 5)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['rejectionReason'],
        message: 'Alasan penolakan wajib diisi minimal 5 karakter.',
      });
    }
  });

export const adminActivitiesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ReportFilterQueryDto = z.infer<typeof reportFilterQuerySchema>;
export type CreateReportDto = z.infer<typeof createReportSchema>;
export type ModerateReportDto = z.infer<typeof moderateReportSchema>;
export type AdminActivitiesQueryDto = z.infer<
  typeof adminActivitiesQuerySchema
>;
