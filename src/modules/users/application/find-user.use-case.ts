import { Inject, Injectable } from "@nestjs/common";
import {
  type FindUsersQuery,
  USER_PORT,
  type UserPort,
} from "../domain/user.port.js";
import { UserNotFoundError } from "../domain/user.error.js";
import { PaginatedResult } from "../../../shared/domain/pagination.js";
import type { PublicUser, User } from "../domain/user.entity.js";

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
  };
}

@Injectable()
export class FindUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort
  ) { }

  async all(query: FindUsersQuery): Promise<PaginatedResult<PublicUser>> {
    const result = await this.userPort.findAll(query);

    return {
      data: result.data.map(toPublicUser),
      meta: result.meta,
    };
  }

  async byId(id: string): Promise<PublicUser> {
    const user = await this.userPort.findUserById(id);
    if (!user) {
      throw new UserNotFoundError();
    }

    return toPublicUser(user);
  }

  async byEmail(email: string): Promise<PublicUser> {
    const user = await this.userPort.findUserByEmail(email);
    if (!user) {
      throw new UserNotFoundError();
    }

    return toPublicUser(user);
  }

  async byFullName(fullName: string): Promise<PublicUser[]> {
    const users = await this.userPort.findUserByFullName(fullName);
    return users.map(toPublicUser);
  }
}
