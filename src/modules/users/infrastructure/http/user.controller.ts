import { Body, Controller, HttpCode, Post, UsePipes } from "@nestjs/common";
import { CreateUserUseCase } from "../../application/create-user.use-case.js";
import { Throttle } from "@nestjs/throttler";
import { ZodValidationPipe } from "../../../../shared/infrastructure/http/zod-validation.pipe.js";
import { type CreateUserDTO, createUserSchema } from "./user.schema.js";
import type { PublicUser } from '../../domain/user.entity.js';

@Controller("users")
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase
  ) { }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(201)
  @UsePipes(new ZodValidationPipe(createUserSchema))
  createUser(@Body() body: CreateUserDTO): Promise<PublicUser> {
    return this.createUserUseCase.execute(body);
  }
}
