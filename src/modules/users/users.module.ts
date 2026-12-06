import { Module } from '@nestjs/common';
import { CreateUserUseCase } from './application/create-user.use-case.js';
import { USER_PASSWORD_HASHER_PORT, USER_PORT } from './domain/user.port.js';
import { DrizzleUserAdapter } from './infrastructure/adapters/drizzle-user.adapter.js';
import { NestjsUserPasswordHasherAdapter } from './infrastructure/adapters/nestjs-password-hasher.adapter.js';
import { UserController } from './infrastructure/http/user.controller.js';
import { FindUserUseCase } from './application/find-user.use-case.js';
import { UpdateUserUseCase } from './application/update-user.use-case.js';
import { DeleteUserUseCase } from './application/delete-user.use-case.js';

@Module({
  controllers: [UserController],
  providers: [
    CreateUserUseCase,
    FindUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    {
      provide: USER_PORT,
      useClass: DrizzleUserAdapter,
    },
    {
      provide: USER_PASSWORD_HASHER_PORT,
      useClass: NestjsUserPasswordHasherAdapter,
    },
  ],
  exports: [USER_PORT],
})
export class UsersModule {}
