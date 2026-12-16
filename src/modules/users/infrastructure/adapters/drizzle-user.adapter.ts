import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { count, eq, ilike, or } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { getPgErrorCode } from '../../../../shared/infrastructure/database/pg-error.js';
import {
  users,
  type UserRecord,
} from '../../../../shared/infrastructure/database/schema/users.schema.js';
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
} from '../../domain/user.entity.js';
import { EmailAlreadyExistsError } from '../../domain/user.error.js';
import type { FindUsersQuery, UserPort } from '../../domain/user.port.js';
import {
  createPaginatedResult,
  getPaginationOffset,
  PaginatedResult,
} from '../../../../shared/domain/pagination.js';

function toDomainUser(record: UserRecord): User {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    password: record.passwordHash,
    role: record.role,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

@Injectable()
export class DrizzleUserAdapter implements UserPort {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}

  async createUser(input: CreateUserInput): Promise<User> {
    try {
      const [created] = await this.db
        .insert(users)
        .values({
          fullName: input.fullName,
          email: input.email,
          passwordHash: input.password,
          role: input.role,
        })
        .returning();

      return toDomainUser(created);
    } catch (error) {
      if (getPgErrorCode(error) === '23505') {
        throw new EmailAlreadyExistsError();
      }
      throw error;
    }
  }

  async findAll(query: FindUsersQuery): Promise<PaginatedResult<User>> {
    const search = query.search?.trim();
    const whereClause = search
      ? or(
          ilike(users.fullName, `%${search}%`),
          ilike(users.email, `%${search}%`),
        )
      : undefined;

    const [rows, [{ total }]] = await Promise.all([
      this.db
        .select()
        .from(users)
        .where(whereClause)
        .limit(query.limit)
        .offset(getPaginationOffset(query)),
      this.db.select({ total: count() }).from(users).where(whereClause),
    ]);

    return createPaginatedResult(rows.map(toDomainUser), Number(total), query);
  }

  async findUserById(id: string): Promise<User | undefined> {
    const [found] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return found ? toDomainUser(found) : undefined;
  }

  async findUserByEmail(email: string): Promise<User | undefined> {
    const [found] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return found ? toDomainUser(found) : undefined;
  }

  async findUserByFullName(fullName: string): Promise<User[]> {
    const rows = await this.db
      .select()
      .from(users)
      .where(ilike(users.fullName, `%${fullName.trim()}%`));

    return rows.map(toDomainUser);
  }

  async updateUser(
    id: string,
    input: UpdateUserInput,
  ): Promise<User | undefined> {
    const changes: Partial<typeof users.$inferInsert> = {};
    if (input.fullName !== undefined) changes.fullName = input.fullName;
    if (input.email !== undefined) changes.email = input.email;
    if (input.password !== undefined) changes.passwordHash = input.password;
    if (input.role !== undefined) changes.role = input.role;

    try {
      const [updated] = await this.db
        .update(users)
        .set(changes)
        .where(eq(users.id, id))
        .returning();

      return updated ? toDomainUser(updated) : undefined;
    } catch (error) {
      if (getPgErrorCode(error) === '23505') {
        throw new EmailAlreadyExistsError();
      }
      throw error;
    }
  }

  async deleteUser(id: string): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id));
  }
}
