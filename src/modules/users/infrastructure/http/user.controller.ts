import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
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
import { type CreateUserDTO, createUserSchema, type UpdateUserDTO, updateUserSchema } from './user.schema.js';
import { UpdateUserUseCase } from '../../application/update-user.use-case.js';
import { Public } from '@nestjs/authentication';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { zodToSwaggerSchema } from '../../../../shared/infrastructure/http/swagger-zod.js';
import { type PaginationQueryDto, paginationQuerySchema } from '../../../../shared/infrastructure/http/pagination.schema.js';
import { PaginatedResult } from '../../../../shared/domain/pagination.js';
import { DeleteUserUseCase } from '../../application/delete-user.use-case.js';

@ApiTags('Users')
@Controller('users')
@UseGuards(RolesGuard)
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly findUserUseCase: FindUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) { }

  @ApiBearerAuth()
  @Roles('admin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(201)
  @ApiBody({ schema: zodToSwaggerSchema(createUserSchema) })
  @UsePipes(new ZodValidationPipe(createUserSchema))
  createUser(@Body() body: CreateUserDTO): Promise<PublicUser> {
    return this.createUserUseCase.execute(body);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Put(":id")
  @HttpCode(200)
  @ApiBody({ schema: zodToSwaggerSchema(updateUserSchema) })
  @UsePipes(new ZodValidationPipe(updateUserSchema))
  updateUser(@Param("id") id: string, @Body() body: UpdateUserDTO): Promise<PublicUser> {
    return this.updateUserUseCase.execute(id, body);
  }

  @Get()
  @HttpCode(200)
  @Public()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAllUsers(
    @Query(new ZodValidationPipe(paginationQuerySchema)) query: PaginationQueryDto
  ): Promise<PaginatedResult<PublicUser>> {
    return this.findUserUseCase.all(query);
  }

  @Get(":id")
  @HttpCode(200)
  @Public()
  findUserById(@Param("id") id: string): Promise<PublicUser> {
    return this.findUserUseCase.byId(id);
  }

  @Get("/email/:email")
  @HttpCode(200)
  @Public()
  findUserByEmail(@Param("email") email: string): Promise<PublicUser> {
    return this.findUserUseCase.byEmail(email);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Delete(":id")
  @HttpCode(204)
  deleteUser(@Param("id") id: string): Promise<void> {
    return this.deleteUserUseCase.execute(id);
  }
}
