import { PaginatedResult, PaginationQuery } from '../../../shared/domain/pagination.js';
import type { CreateUserInput, UpdateUserInput, User } from './user.entity.js';

export const USER_PORT = Symbol('USER_PORT');
export const USER_PASSWORD_HASHER_PORT = Symbol('USER_PASSWORD_HASHER_PORT');

export interface FindUsersQuery extends PaginationQuery {
  search?: string;
}

export interface UserPort {
  createUser(input: CreateUserInput): Promise<User>;
  updateUser(id: string, input: UpdateUserInput): Promise<User | undefined>;
  findAll(query: FindUsersQuery): Promise<PaginatedResult<User>>;
  findUserById(id: string): Promise<User | undefined>;
  findUserByEmail(email: string): Promise<User | undefined>;
  findUserByFullName(fullName: string): Promise<User[]>;
  deleteUser(id: string): Promise<void>;
}

export interface UserPasswordHasherPort {
  hash(password: string): Promise<string>;
}
