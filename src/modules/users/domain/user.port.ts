import type { CreateUserInput, User } from './user.entity.js';

export const USER_PORT = Symbol('USER_PORT');
export const USER_PASSWORD_HASHER_PORT = Symbol('USER_PASSWORD_HASHER_PORT');

export interface UserPort {
  createUser(input: CreateUserInput): Promise<User>;
  findUserById(id: string): Promise<User | undefined>;
  findUserByEmail(email: string): Promise<User | undefined>;
}

export interface UserPasswordHasherPort {
  hash(password: string): Promise<string>;
}
