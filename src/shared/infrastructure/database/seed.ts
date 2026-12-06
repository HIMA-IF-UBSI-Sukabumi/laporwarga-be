import { PasswordHasher } from '@nestjs/authentication';
import { drizzle } from 'drizzle-orm/node-postgres';
import { users } from './schema/users.schema.js';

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
  } finally {
    await db.$client.end();
  }
}

await seed();
