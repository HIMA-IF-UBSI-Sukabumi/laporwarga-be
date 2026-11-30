import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { DatabaseHealthPort } from '../../domain/health.port.js';

@Injectable()
export class DrizzleHealthAdapter implements DatabaseHealthPort {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase
  ) {}

  async ping(): Promise<boolean> {
    try {
      await this.db.execute(sql`SELECT 1`)
      return true
    } catch {
      return false
    }
  }
}