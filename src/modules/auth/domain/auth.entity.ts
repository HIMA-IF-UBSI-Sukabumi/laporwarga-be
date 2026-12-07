import type { UserRole } from '../../users/domain/user.entity.js';

export interface AuthSession {
  fullName: string;
  email: string;
  role: UserRole;
  accessToken: string;
}
