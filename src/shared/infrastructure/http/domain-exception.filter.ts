import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from '../../domain/domain-error.js';

interface ErrorBody {
  statusCode: number;
  code: string;
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Translates DomainError, Nest HttpException, and unexpected errors
 * into a consistent ApiErrorPayload JSON response.
 */
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof DomainError) {
      response.status(exception.statusCode).json({
        statusCode: exception.statusCode,
        code: exception.code,
        message: exception.message,
      } satisfies ErrorBody);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();

      if (status === 401) {
        response.status(401).json({
          statusCode: 401,
          code: 'UNAUTHORIZED',
          message:
            'Sesi tidak valid atau Anda belum masuk. Silakan masuk terlebih dahulu.',
        } satisfies ErrorBody);
        return;
      }

      if (status === 429) {
        response.status(429).json({
          statusCode: 429,
          code: 'TOO_MANY_REQUESTS',
          message:
            'Terlalu banyak percobaan. Silakan tunggu beberapa menit sebelum mencoba lagi.',
        } satisfies ErrorBody);
        return;
      }

      if (typeof raw === 'object' && raw !== null) {
        const body = raw as Record<string, unknown>;
        const message = Array.isArray(body.message)
          ? String(body.message[0])
          : typeof body.message === 'string'
            ? body.message
            : exception.message;

        response.status(status).json({
          statusCode: status,
          code: typeof body.code === 'string' ? body.code : 'HTTP_ERROR',
          message,
          ...(body.errors && typeof body.errors === 'object'
            ? { errors: body.errors as Record<string, string[]> }
            : {}),
        } satisfies ErrorBody);
        return;
      }

      response.status(status).json({
        statusCode: status,
        code: 'HTTP_ERROR',
        message: typeof raw === 'string' ? raw : exception.message,
      } satisfies ErrorBody);
      return;
    }

    const causeMessage =
      exception instanceof Error && exception.cause
        ? `\nCaused by: ${exception.cause instanceof Error ? exception.cause.message : JSON.stringify(exception.cause)}`
        : '';

    this.logger.error(
      'Unhandled exception',
      `${exception instanceof Error ? exception.stack : String(exception)}${causeMessage}`,
    );

    response.status(500).json({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Terjadi kendala pada server. Silakan coba beberapa saat lagi.',
    } satisfies ErrorBody);
  }
}
