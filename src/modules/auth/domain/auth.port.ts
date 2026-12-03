import type {
  CreateUserInput,
  User,
  UserRole,
} from '../../users/domain/user.entity.js';

export const AUTH_USER_PORT = Symbol('AUTH_USER_PORT');
export const PASSWORD_HASHER_PORT = Symbol('PASSWORD_HASHER_PORT');
export const TOKEN_PORT = Symbol('TOKEN_PORT');

export interface AuthUserPort {
  createUser(input: CreateUserInput): Promise<User>;
  findUserById(id: string): Promise<User | undefined>;
  findUserByEmail(email: string): Promise<User | undefined>;
}

export interface PasswordHasherPort {
  hash(password: string): Promise<string>;
  verify(password: string, passwordHash?: string): Promise<boolean>;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface TokenPort {
  issueAccessToken(payload: TokenPayload): Promise<string>;
}
