import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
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
import {
  type CreateUserDTO,
  createUserSchema,
  type FindUsersQueryDTO,
  findUsersQuerySchema,
  type UpdateUserDTO,
  updateUserSchema,
} from './user.schema.js';
import { UpdateUserUseCase } from '../../application/update-user.use-case.js';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { zodToSwaggerSchema } from '../../../../shared/infrastructure/http/swagger-zod.js';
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
  @ApiOperation({ summary: 'Buat pengguna baru (Admin)' })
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
  @ApiOperation({ summary: 'Perbarui data pengguna (Admin)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Roles('admin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Put(':id')
  @HttpCode(200)
  @ApiBody({ schema: zodToSwaggerSchema(updateUserSchema) })
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateUserSchema)) body: UpdateUserDTO,
  ): Promise<PublicUser> {
    return this.updateUserUseCase.execute(id, body);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Daftar semua pengguna dengan pagination & search (Admin)' })
  @Roles('admin')
  @Get()
  @HttpCode(200)
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  findAllUsers(
    @Query(new ZodValidationPipe(findUsersQuerySchema)) query: FindUsersQueryDTO
  ): Promise<PaginatedResult<PublicUser>> {
    return this.findUserUseCase.all(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cari pengguna berdasarkan nama lengkap (Admin)' })
  @ApiParam({ name: 'fullName', type: String })
  @Roles('admin')
  @Get('full-name/:fullName')
  @HttpCode(200)
  findUserByFullName(@Param('fullName') fullName: string): Promise<PublicUser[]> {
    return this.findUserUseCase.byFullName(fullName);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Detail pengguna berdasarkan ID (Admin)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Roles('admin')
  @Get(':id')
  @HttpCode(200)
  findUserById(@Param('id', ParseUUIDPipe) id: string): Promise<PublicUser> {
    return this.findUserUseCase.byId(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Detail pengguna berdasarkan email (Admin)' })
  @ApiParam({ name: 'email', type: String })
  @Roles('admin')
  @Get('email/:email')
  @HttpCode(200)
  findUserByEmail(@Param('email') email: string): Promise<PublicUser> {
    return this.findUserUseCase.byEmail(email);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus pengguna (Admin)' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @Roles('admin')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Delete(':id')
  @HttpCode(204)
  deleteUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.deleteUserUseCase.execute(id);
  }
}
