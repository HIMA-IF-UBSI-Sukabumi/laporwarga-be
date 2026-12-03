import { Inject, Injectable } from '@nestjs/common';
import type {
  CreateUserInput,
  User,
} from '../../../users/domain/user.entity.js';
import { USER_PORT, type UserPort } from '../../../users/domain/user.port.js';
import type { AuthUserPort } from '../../domain/auth.port.js';

@Injectable()
export class UsersAuthUserAdapter implements AuthUserPort {
  constructor(
    @Inject(USER_PORT)
    private readonly userPort: UserPort,
  ) {}

  createUser(input: CreateUserInput): Promise<User> {
    return this.userPort.createUser(input);
  }

  findUserById(id: string): Promise<User | undefined> {
    return this.userPort.findUserById(id);
  }

  findUserByEmail(email: string): Promise<User | undefined> {
    return this.userPort.findUserByEmail(email);
  }
}
