import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { UsersModule } from '../users/users.module.js';
import { GetProfileUseCase } from './application/get-profile.use-case.js';
import { LoginUseCase } from './application/login.use-case.js';
import { RegisterUseCase } from './application/register.use-case.js';
import {
  AUTH_USER_PORT,
  PASSWORD_HASHER_PORT,
  TOKEN_PORT,
} from './domain/auth.port.js';
import { JwtAuthProvider } from './infrastructure/adapters/jwt-auth.provider.js';
import { NestjsPasswordHasherAdapter } from './infrastructure/adapters/nestjs-password-hasher.adapter.js';
import { NestjsTokenAdapter } from './infrastructure/adapters/nestjs-token.adapter.js';
import { UsersAuthUserAdapter } from './infrastructure/adapters/users-auth-user.adapter.js';
import { AuthController } from './infrastructure/http/auth.controller.js';

const DEV_FALLBACK_JWT_SECRET = 'dev-only-jwt-secret-key-min-32-bytes!';

@Module({
  imports: [
    UsersModule,
    AuthenticationModule.forRoot({
      accessToken: {
        key:
          process.env.JWT_SECRET ||
          (process.env.NODE_ENV === 'production'
            ? ''
            : DEV_FALLBACK_JWT_SECRET),
        ttl: '7d',
      },
      refreshToken: false,
    }),
  ],
  controllers: [AuthController],
  providers: [
    JwtAuthProvider,
    RegisterUseCase,
    LoginUseCase,
    GetProfileUseCase,
    {
      provide: AUTH_USER_PORT,
      useClass: UsersAuthUserAdapter,
    },
    {
      provide: PASSWORD_HASHER_PORT,
      useClass: NestjsPasswordHasherAdapter,
    },
    {
      provide: TOKEN_PORT,
      useClass: NestjsTokenAdapter,
    },
  ],
  exports: [AUTH_USER_PORT],
})
export class AuthModule {}
