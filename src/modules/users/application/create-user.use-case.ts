import { Inject } from "@nestjs/common";
import { USER_PORT, type UserPort } from "../domain/user.port.js";
import { PASSWORD_HASHER_PORT, type PasswordHasherPort } from "../../auth/domain/auth.port.js";
import { CreateUserInput, type UserRole } from "../domain/user.entity.js";

export class CreateUserUseCase {
  constructor(
    @Inject(USER_PORT) private readonly userPort: UserPort,
    @Inject(PASSWORD_HASHER_PORT) private readonly passwordHasherPort: PasswordHasherPort,
  ) { }

  async execute(command: CreateUserInput) {
    const email = command.email.trim().toLowerCase()
    const passwordHash = await this.passwordHasherPort.hash(command.password)
    const userRole: UserRole = command.role

    const user = await this.userPort.createUser({
      fullName: command.fullName,
      email,
      password: passwordHash,
      role: userRole
    })

    return user
  }
}

