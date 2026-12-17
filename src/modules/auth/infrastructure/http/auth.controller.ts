import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UsePipes,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { zodToSwaggerSchema } from '../../../../shared/infrastructure/http/swagger-zod.js';
import { GetProfileUseCase } from '../../application/get-profile.use-case.js';
import { LoginUseCase } from '../../application/login.use-case.js';
import { RegisterUseCase } from '../../application/register.use-case.js';
import type { PublicUser } from '../../../users/domain/user.entity.js';
import type { AuthSession } from '../../domain/auth.entity.js';
import {
  loginSchema,
  registerSchema,
  type LoginDto,
  type RegisterDto,
} from './auth.schemas.js';
import { ZodValidationPipe } from '../../../../shared/infrastructure/http/zod-validation.pipe.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
  ) {}

  @Public()
  @ApiOperation({ summary: 'Registrasi akun warga baru' })
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  @ApiBody({ schema: zodToSwaggerSchema(registerSchema) })
  @UsePipes(new ZodValidationPipe(registerSchema))
  register(@Body() body: RegisterDto): Promise<AuthSession> {
    return this.registerUseCase.execute(body);
  }

  @Public()
  @ApiOperation({ summary: 'Masuk untuk mendapatkan access token' })
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  @ApiBody({ schema: zodToSwaggerSchema(loginSchema) })
  @UsePipes(new ZodValidationPipe(loginSchema))
  login(@Body() body: LoginDto): Promise<AuthSession> {
    return this.loginUseCase.execute(body);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ambil profil pengguna yang sedang login' })
  @Get('me')
  me(@CurrentUser() user: PublicUser): Promise<PublicUser> {
    return this.getProfileUseCase.execute(user.id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Keluar dari sesi' })
  @Post('logout')
  @HttpCode(200)
  logout(): { message: string } {
    return { message: 'Berhasil keluar.' };
  }
}
