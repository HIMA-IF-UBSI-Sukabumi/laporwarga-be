export type UserRole = 'admin' | 'warga';

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type PublicUser = Pick<User, 'id' | 'fullName' | 'email' | 'role'>;

export interface CreateUserInput {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface AuthSession {
  fullName: string;
  email: string;
  accessToken: string;
}
