import { Inject, Injectable } from "@nestjs/common";
import { USER_PORT, type UserPort } from "../domain/user.port.js";
import { UserNotFoundError } from "../domain/user.error.js";

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort
  ) { }

  async execute(id: string): Promise<void> {
    if (!id) {
      throw new UserNotFoundError();
    }

    await this.userPort.deleteUser(id);
  }
}
