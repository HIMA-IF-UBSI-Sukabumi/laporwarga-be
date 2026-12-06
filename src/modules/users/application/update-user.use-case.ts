import { Inject, Injectable } from "@nestjs/common";
import { USER_PASSWORD_HASHER_PORT, USER_PORT, type UserPasswordHasherPort, type UserPort } from "../domain/user.port.js";
import { PublicUser, UpdateUserInput, User } from "../domain/user.entity.js";
import { UserNotFoundError } from "../domain/user.error.js";

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort,
    @Inject(USER_PASSWORD_HASHER_PORT) private readonly passwordHasher: UserPasswordHasherPort
  ) { }

  async execute(id: string, command: UpdateUserInput): Promise<PublicUser> {
    const existingUser = await this.userPort.findUserById(id)

    if (!existingUser) {
      throw new UserNotFoundError();
    }
    
    const hashedPassword = await this.passwordHasher.hash(command?.password);
    const user = await this.userPort.updateUser(id, { ...command, password: hashedPassword })

    return user as PublicUser
  }
}
