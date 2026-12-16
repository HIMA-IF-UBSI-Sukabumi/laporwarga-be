import { PasswordHasher } from '@nestjs/authentication';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  categories,
  type NewCategoryRecord,
} from './schema/categories.schema.js';
import {
  reportUpdates,
  type NewReportUpdatesRecord,
} from './schema/report-updates.schema.js';
import {
  reports,
  type NewReportRecord,
} from './schema/reports.schema.js';
import { users, type NewUserRecord } from './schema/users.schema.js';

const TOTAL_USERS = 100;
const TOTAL_REPORTS = 100;

const DEFAULT_CATEGORIES: NewCategoryRecord[] = [
  {
    slug: 'jalan-rusak',
    name: 'Jalan Rusak',
    description: 'Jalan berlubang, retak parah, atau membahayakan pengendara.',
    hint: 'Foto jalan berlubang atau rusak dengan patokan lokasi sekitar.',
  },
  {
    slug: 'lampu-jalan-mati',
    name: 'Lampu Jalan Mati',
    description: 'Penerangan jalan umum padam, berkedip, atau tiang rusak.',
    hint: 'Cantumkan titik tiang lampu dan kondisi pencahayaan sekitar.',
  },
  {
    slug: 'drainase-tersumbat',
    name: 'Drainase Tersumbat',
    description: 'Saluran air mampet, meluap, atau memicu genangan/banjir.',
    hint: 'Foto saluran air yang tersumbat atau genangan di lokasi.',
  },
  {
    slug: 'sampah-menumpuk',
    name: 'Sampah Menumpuk',
    description: 'Tumpukan sampah liar atau TPS meluber belum terangkut.',
    hint: 'Foto area penumpukan sampah yang mengganggu lingkungan.',
  },
  {
    slug: 'fasilitas-umum-rusak',
    name: 'Fasilitas Umum Rusak',
    description: 'Kerusakan trotoar, halte, taman, rambu, atau fasilitas publik.',
    hint: 'Foto bagian fasilitas umum yang mengalami kerusakan.',
  },
  {
    slug: 'lainnya',
    name: 'Lainnya',
    description: 'Laporan permasalahan lingkungan atau layanan publik lainnya.',
    hint: 'Sertakan foto dan deskripsi jelas agar cepat ditindaklanjuti.',
  },
];

const FIRST_NAMES = [
  'Adi',
  'Agus',
  'Ahmad',
  'Andi',
  'Arief',
  'Bagus',
  'Bambang',
  'Budi',
  'Cahyo',
  'Dedi',
  'Dewi',
  'Dian',
  'Eka',
  'Endah',
  'Fajar',
  'Fitri',
  'Gilang',
  'Hadi',
  'Hendra',
  'Indah',
  'Intan',
  'Irfan',
  'Joko',
  'Kartika',
  'Lestari',
  'Lukman',
  'Maya',
  'Nadia',
  'Nur',
  'Putri',
  'Rahmat',
  'Rani',
  'Ratna',
  'Reza',
  'Rina',
  'Rizky',
  'Sari',
  'Siti',
  'Taufik',
  'Wulan',
];

const LAST_NAMES = [
  'Pratama',
  'Saputra',
  'Wijaya',
  'Santoso',
  'Hidayat',
  'Kusuma',
  'Nugroho',
  'Permana',
  'Setiawan',
  'Ramadhan',
  'Lestari',
  'Utami',
  'Purnama',
  'Hakim',
  'Fauzi',
  'Maulana',
  'Suryadi',
  'Kurniawan',
  'Wibowo',
  'Susanto',
];

const AREAS = [
  'Cikole, Kota Sukabumi',
  'Citamiang, Kota Sukabumi',
  'Warudoyong, Kota Sukabumi',
  'Gunungpuyuh, Kota Sukabumi',
  'Baros, Kota Sukabumi',
  'Lembursitu, Kota Sukabumi',
  'Cibeureum, Kota Sukabumi',
  'Cisaat, Kab. Sukabumi',
];

const STREETS = [
  'Jl. Ahmad Yani',
  'Jl. Siliwangi',
  'Jl. R. Syamsudin SH',
  'Jl. Bhayangkara',
  'Jl. Pelabuhan II',
  'Jl. Sudirman',
  'Jl. Veteran',
  'Jl. Brawijaya',
  'Jl. Otto Iskandardinata',
  'Jl. Perintis Kemerdekaan',
];

const REPORT_TEMPLATES: Record<
  string,
  {
    titles: string[];
    descriptions: string[];
    photoUrl: string;
    photoAlt: string;
  }
> = {
  'jalan-rusak': {
    titles: [
      'Jalan berlubang cukup dalam di tikungan',
      'Aspal mengelupas dan bergelombang',
      'Lubang besar membahayakan pengendara motor',
    ],
    descriptions: [
      'Kondisi jalan sudah berlubang sejak dua minggu terakhir dan sering tergenang air saat hujan sehingga rawan kecelakaan.',
      'Permukaan aspal rusak parah di jalur utama warga, mohon segera dilakukan penambalan sebelum memakan korban.',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1742036953041-613dd835ee82?auto=format&fit=crop&w=1200&q=80',
    photoAlt: 'Foto kondisi jalan aspal rusak dan berlubang',
  },
  'lampu-jalan-mati': {
    titles: [
      'Lampu PJU padam total di malam hari',
      'Tiang lampu jalan berkedip dan hampir mati',
      'Kawasan gelap gulita karena 3 lampu jalan mati',
    ],
    descriptions: [
      'Penerangan jalan umum tidak menyala sejak beberapa hari lalu sehingga area sekitar menjadi sangat gelap dan rawan kejahatan.',
      'Lampu PJU di dekat persimpangan mati total pada malam hari, mengganggu visibilitas pengendara dan pejalan kaki.',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1773992921626-35ac2eaf6d20?auto=format&fit=crop&w=1200&q=80',
    photoAlt: 'Foto penerangan jalan umum pada malam hari',
  },
  'drainase-tersumbat': {
    titles: [
      'Saluran air mampet dipenuhi endapan lumpur',
      'Got meluap ke badan jalan saat hujan deras',
      'Drainase tersumbat sampah rumah tangga',
    ],
    descriptions: [
      'Setiap kali hujan turun lebih dari 30 menit, air dari selokan langsung meluap ke jalan dan pekarangan rumah warga.',
      'Saluran drainase tersumbat sedimentasi dan sampah plastik sehingga menimbulkan bau tidak sedap dan genangan.',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1745265797120-7c9718c72659?auto=format&fit=crop&w=1200&q=80',
    photoAlt: 'Foto saluran drainase yang tergenang air',
  },
  'sampah-menumpuk': {
    titles: [
      'Tumpukan sampah liar di pinggir jalan',
      'TPS sementara meluber belum diangkut',
      'Sampah menumpuk menimbulkan bau menyengat',
    ],
    descriptions: [
      'Sampah sudah menumpuk selama beberapa hari tanpa pengangkutan, mulai berserakan ke jalan dan mengundang lalat.',
      'Ada pembuangan sampah liar di lahan kosong dekat permukiman warga yang sangat mengganggu kenyamanan lingkungan.',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1738717193515-cdd64b487090?auto=format&fit=crop&w=1200&q=80',
    photoAlt: 'Foto tumpukan sampah di pinggir jalan',
  },
  'fasilitas-umum-rusak': {
    titles: [
      'Trotoar amblas membahayakan pejalan kaki',
      'Atap halte rusak dan berkarat',
      'Rambu lalu lintas miring hampir roboh',
    ],
    descriptions: [
      'Kondisi fasilitas umum di lokasi sudah tidak layak pakai dan berpotensi membahayakan warga yang melintas.',
      'Kerusakan sudah berlangsung lama dan membutuhkan perbaikan dari dinas terkait agar dapat digunakan kembali dengan aman.',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1788028647372-a11483b948b3?auto=format&fit=crop&w=1200&q=80',
    photoAlt: 'Foto fasilitas umum halte dan trotoar yang rusak',
  },
  lainnya: {
    titles: [
      'Pohon tua rawan tumbang di pinggir jalan',
      'Kabel utilitas menjuntai rendah ke jalan',
      'Penutup manhole besi hilang di badan jalan',
    ],
    descriptions: [
      'Kondisi di lapangan cukup membahayakan pengguna jalan terutama saat angin kencang atau malam hari.',
      'Mohon tindak lanjut petugas terkait untuk melakukan pengecekan dan penanganan di titik lokasi tersebut.',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1723363966027-700fe2619248?auto=format&fit=crop&w=1200&q=80',
    photoAlt: 'Foto pohon tumbang menghalangi jalan',
  },
};

const REPORT_STATUSES = [
  'menunggu_verifikasi',
  'diverifikasi',
  'sedang_diproses',
  'ditolak',
  'selesai',
] as const;

async function seed100(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to run the seeder.');
  }

  const db = drizzle(databaseUrl);
  const passwordHasher = new PasswordHasher();

  try {
    const adminPasswordHash = await passwordHasher.hash(
      process.env.ADMIN_PASSWORD ?? 'Admin123!',
    );
    const defaultPasswordHash = await passwordHasher.hash('Password123!');

    const userRows: NewUserRecord[] = Array.from(
      { length: TOTAL_USERS },
      (_, index) => {
        if (index === 0) {
          return {
            fullName: process.env.ADMIN_FULL_NAME ?? 'Admin LaporWarga',
            email: (process.env.ADMIN_EMAIL ?? 'admin@laporwarga.id')
              .trim()
              .toLowerCase(),
            passwordHash: adminPasswordHash,
            role: 'admin',
          };
        }

        const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
        const lastName =
          LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
        const isExtraAdmin = index <= 4;

        return {
          fullName: `${firstName} ${lastName}`,
          email: isExtraAdmin
            ? `admin${index}@laporwarga.id`
            : `warga${index}@laporwarga.id`,
          passwordHash: defaultPasswordHash,
          role: isExtraAdmin ? 'admin' : 'warga',
        };
      },
    );

    await db
      .insert(users)
      .values(userRows)
      .onConflictDoNothing({ target: users.email });

    await db
      .insert(categories)
      .values(DEFAULT_CATEGORIES)
      .onConflictDoNothing({ target: categories.slug });

    const allUsers = await db
      .select({ id: users.id, role: users.role, email: users.email })
      .from(users);
    const allCategories = await db
      .select({ id: categories.id, slug: categories.slug })
      .from(categories);

    const adminUsers = allUsers.filter((u) => u.role === 'admin');
    const wargaUsers = allUsers.filter((u) => u.role === 'warga');

    if (adminUsers.length === 0 || wargaUsers.length === 0 || allCategories.length === 0) {
      throw new Error('Missing seeded users or categories for report generation.');
    }

    const year = new Date().getFullYear();
    const now = Date.now();
    const reportRows: NewReportRecord[] = Array.from(
      { length: TOTAL_REPORTS },
      (_, index) => {
        const category = allCategories[index % allCategories.length];
        const reporter = wargaUsers[index % wargaUsers.length];
        const status = REPORT_STATUSES[index % REPORT_STATUSES.length];
        const template =
          REPORT_TEMPLATES[category.slug] ?? REPORT_TEMPLATES.lainnya;
        const title = `${template.titles[index % template.titles.length]} #${index + 1}`;
        const description =
          template.descriptions[index % template.descriptions.length];
        const area = AREAS[index % AREAS.length];
        const street = STREETS[index % STREETS.length];
        const createdAt = new Date(now - (TOTAL_REPORTS - index) * 3_600_000);

        return {
          reportNumber: `LW-${year}-S${String(index + 1).padStart(5, '0')}`,
          userId: reporter.id,
          categoryId: category.id,
          title,
          description,
          photoUrl: template.photoUrl,
          photoAlt: template.photoAlt,
          address: `${street} No. ${(index % 150) + 1}, ${area}`,
          area,
          latitude: -6.921 + ((index % 20) - 10) * 0.0025,
          longitude: 106.926 + ((index % 20) - 10) * 0.0025,
          status,
          isPublic:
            status === 'diverifikasi' ||
            status === 'sedang_diproses' ||
            status === 'selesai',
          adminNote:
            status === 'diverifikasi' ||
            status === 'sedang_diproses' ||
            status === 'selesai'
              ? 'Laporan telah diverifikasi dan diteruskan ke petugas lapangan.'
              : null,
          rejectedReason:
            status === 'ditolak'
              ? 'Lokasi dan foto pendukung kurang jelas untuk ditindaklanjuti.'
              : null,
          createdAt,
          updatedAt: createdAt,
        };
      },
    );

    const insertedReports = await db
      .insert(reports)
      .values(reportRows)
      .onConflictDoNothing({ target: reports.reportNumber })
      .returning({
        id: reports.id,
        status: reports.status,
        createdAt: reports.createdAt,
      });

    const updateRows: NewReportUpdatesRecord[] = [];
    for (let i = 0; i < insertedReports.length; i++) {
      const report = insertedReports[i];
      if (report.status === 'menunggu_verifikasi') {
        continue;
      }

      const admin = adminUsers[i % adminUsers.length];
      updateRows.push({
        reportId: report.id,
        adminId: admin.id,
        oldStatus: 'menunggu_verifikasi',
        newStatus: report.status,
        note:
          report.status === 'ditolak'
            ? 'Laporan ditolak karena informasi lokasi belum lengkap.'
            : `Status diperbarui menjadi ${report.status.replaceAll('_', ' ')}.`,
        createdAt: new Date(report.createdAt.getTime() + 1_800_000),
      });
    }

    if (updateRows.length > 0) {
      await db.insert(reportUpdates).values(updateRows);
    }

    console.log(
      `Seed-100 complete: ensured ${userRows.length} users, ${DEFAULT_CATEGORIES.length} categories, inserted ${insertedReports.length} reports and ${updateRows.length} report updates.`,
    );
  } finally {
    await db.$client.end();
  }
}

await seed100();
