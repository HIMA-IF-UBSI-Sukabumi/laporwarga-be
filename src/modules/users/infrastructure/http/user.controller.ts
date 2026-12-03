import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Roles } from '../../../../shared/infrastructure/http/roles.decorator.js';
import { RolesGuard } from '../../../../shared/infrastructure/http/roles.guard.js';
import { ZodValidationPipe } from '../../../../shared/infrastructure/http/zod-validation.pipe.js';
import { CreateUserUseCase } from '../../application/create-user.use-case.js';
import { FindUserUseCase } from '../../application/find-user.use-case.js';
import type { PublicUser } from '../../domain/user.entity.js';
import { type CreateUserDTO, createUserSchema } from './user.schema.js';

@Controller('users')
@UseGuards(RolesGuard)
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findUserUseCase: FindUserUseCase
  ) { }

  @Roles('admin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(201)
  @UsePipes(new ZodValidationPipe(createUserSchema))
  createUser(@Body() body: CreateUserDTO): Promise<PublicUser> {
    return this.createUserUseCase.execute(body);
  }

  @Get(":id")
  findUserById(@Param("id") id: string): Promise<PublicUser> {
    return this.findUserUseCase.byId(id);
  }

  @Get("/email/:email")
  findUserByEmail(@Param("email") email: string): Promise<PublicUser> {
    return this.findUserUseCase.byEmail(email);
  }
}
