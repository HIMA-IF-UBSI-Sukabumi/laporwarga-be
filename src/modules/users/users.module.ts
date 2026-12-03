import { Module } from '@nestjs/common';
import { USER_PORT } from './domain/user.port.js';
import { DrizzleUserAdapter } from './infrastructure/adapters/drizzle-user.adapter.js';

@Module({
  providers: [
    {
      provide: USER_PORT,
      useClass: DrizzleUserAdapter,
    },
  ],
  exports: [USER_PORT],
})
export class UsersModule {}
