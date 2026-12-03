import type { CreateUserInput, User } from './user.entity.js';

export const USER_PORT = Symbol('USER_PORT');

export interface UserPort {
  createUser(input: CreateUserInput): Promise<User>;
  findUserById(id: string): Promise<User | undefined>;
  findUserByEmail(email: string): Promise<User | undefined>;
}
