import { z } from 'zod'
import type { ReportCategoryOption } from '@/features/reports/domain/report.types'

export const CREATE_REPORT_CATEGORIES: ReportCategoryOption[] = [
  {
    value: 'jalan-rusak',
    label: 'Jalan Rusak',
    hint: 'Jalan berlubang, aspal mengelupas, paving amblas',
  },
  {
    value: 'lampu-jalan-mati',
    label: 'Lampu Jalan Mati',
    hint: 'Lampu PJU padam, berkedip, atau tiang bermasalah',
  },
  {
    value: 'drainase-tersumbat',
    label: 'Drainase Tersumbat',
    hint: 'Selokan mampet, air meluap, penutup gorong-gorong rusak',
  },
  {
    value: 'sampah-menumpuk',
    label: 'Sampah Menumpuk',
    hint: 'Tumpukan sampah liar atau bak sampah umum meluber',
  },
  {
    value: 'fasilitas-umum-rusak',
    label: 'Fasilitas Umum Rusak',
    hint: 'Bangku taman, pos warga, rambu lingkungan rusak',
  },
  {
    value: 'lainnya',
    label: 'Lainnya',
    hint: 'Permasalahan sarana lingkungan warga lainnya',
  },
]

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export function formatFileSize(bytes: number | undefined): string {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function validatePhotoFile(file: File | null): string {
  if (!file) {
    return 'Foto bukti kerusakan wajib diunggah.'
  }

  if (
    !ALLOWED_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_TYPES)[number],
    )
  ) {
    return 'Format file tidak didukung. Harap unggah foto berformat JPG, PNG, atau WEBP.'
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `Ukuran foto terlalu besar (${formatFileSize(file.size)}). Ukuran maksimal adalah 5 MB.`
  }

  return ''
}

export const createReportSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Judul laporan wajib diisi.')
      .min(10, 'Judul laporan minimal 10 karakter agar masalah jelas dipahami.')
      .max(120, 'Judul laporan maksimal 120 karakter.'),
    category: z
      .string()
      .min(1, 'Silakan pilih salah satu kategori laporan.'),
    description: z
      .string()
      .trim()
      .min(1, 'Deskripsi permasalahan wajib diisi.')
      .min(
        20,
        'Deskripsi minimal 20 karakter. Jelaskan kondisi kerusakan secara singkat.',
      ),
    photoFile: z
      .custom<File | null>((val) => val === null || val instanceof File)
      .superRefine((file, ctx) => {
        const message = validatePhotoFile(file)
        if (message) {
          ctx.addIssue({ code: 'custom', message })
        }
      }),
    address: z
      .string()
      .trim()
      .min(1, 'Alamat atau patokan lokasi kejadian wajib diisi.')
      .min(
        8,
        'Tuliskan nama jalan atau patokan lokasi yang lebih jelas (minimal 8 karakter).',
      ),
    latitude: z.string(),
    longitude: z.string(),
    agreed: z
      .boolean()
      .refine(
        (val) => val === true,
        'Anda wajib mencentang pernyataan persetujuan kebenaran laporan sebelum melanjutkan.',
      ),
  })
  .superRefine((data, ctx) => {
    const trimmedLat = data.latitude.trim()
    const trimmedLng = data.longitude.trim()

    if (trimmedLat === '' || trimmedLng === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['latitude'],
        message: 'Koordinat Latitude dan Longitude wajib diisi.',
      })
      return
    }

    const lat = Number(trimmedLat)
    const lng = Number(trimmedLng)

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      ctx.addIssue({
        code: 'custom',
        path: ['latitude'],
        message:
          'Koordinat harus berupa angka desimal yang valid (contoh: -6.2088 dan 106.8456).',
      })
      return
    }

    if (lat < -90 || lat > 90) {
      ctx.addIssue({
        code: 'custom',
        path: ['latitude'],
        message: 'Nilai Latitude harus berada di antara -90 hingga 90.',
      })
      return
    }

    if (lng < -180 || lng > 180) {
      ctx.addIssue({
        code: 'custom',
        path: ['latitude'],
        message: 'Nilai Longitude harus berada di antara -180 hingga 180.',
      })
    }
  })

export type CreateReportSchemaValues = z.infer<typeof createReportSchema>
