import { Inject, Injectable } from "@nestjs/common";
import { USER_PORT, type UserPort } from "../domain/user.port.js";
import { UserNotFoundError } from "../domain/user.error.js";
import { PaginatedResult, PaginationQuery } from "../../../shared/domain/pagination.js";
import { PublicUser } from "../domain/user.entity.js";

@Injectable()
export class FindUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort
  ) { }

  async all(query: PaginationQuery): Promise<PaginatedResult<PublicUser>> {
   	const result = await this.userPort.findAll(query);

    return {
      data: result.data.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
      })),
      meta: result.meta,
    };
  }

  async byId(id: string) {
    const user = await this.userPort.findUserById(id)
    if (!user) {
      throw new UserNotFoundError()
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    }
  }

  async byEmail(email: string) {
    const user = await this.userPort.findUserByEmail(email)
    if (!user) {
      throw new UserNotFoundError()
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    }
  }
}
