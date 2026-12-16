import { Pool } from 'pg';

async function fresh(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to reset the database.');
  }

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    await pool.query(
      'TRUNCATE TABLE report_updates, reports, categories, users RESTART IDENTITY CASCADE;',
    );
    console.log('Database tables truncated successfully.');
  } finally {
    await pool.end();
  }
}

await fresh();
