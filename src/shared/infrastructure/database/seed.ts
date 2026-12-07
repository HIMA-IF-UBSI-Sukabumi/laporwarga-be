import { PasswordHasher } from '@nestjs/authentication';
import { drizzle } from 'drizzle-orm/node-postgres';
import { categories } from './schema/categories.schema.js';
import { users } from './schema/users.schema.js';

const DEFAULT_CATEGORIES = [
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
] as const;

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to run the seeder.');
  }

  const email = (process.env.ADMIN_EMAIL ?? 'admin@laporwarga.id')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin123!';
  const fullName = process.env.ADMIN_FULL_NAME ?? 'Admin LaporWarga';

  const db = drizzle(databaseUrl);
  const passwordHasher = new PasswordHasher();

  try {
    const passwordHash = await passwordHasher.hash(password);

    const [inserted] = await db
      .insert(users)
      .values({
        fullName,
        email,
        passwordHash,
        role: 'admin',
      })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id, email: users.email, role: users.role });

    if (inserted) {
      console.log(`Seeded admin user: ${inserted.email} (${inserted.id})`);
    } else {
      console.log(`Admin user already exists: ${email}`);
    }

    await db
      .insert(categories)
      .values([...DEFAULT_CATEGORIES])
      .onConflictDoNothing({ target: categories.slug });

    console.log(`Ensured ${DEFAULT_CATEGORIES.length} default categories.`);
  } finally {
    await db.$client.end();
  }
}

await seed();
