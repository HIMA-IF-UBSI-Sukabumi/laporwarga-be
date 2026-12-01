import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import type { ZodType } from 'zod';

@Injectable()
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);
    if (result.success) {
      return result.data;
    }

    const errors: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_root';
      if (!errors[key]) {
        errors[key] = [];
      }
      errors[key].push(issue.message);
    }

    throw new BadRequestException({
      message: 'Data yang dikirim belum lengkap atau tidak sesuai format.',
      code: 'VALIDATION_ERROR',
      errors,
    });
  }
}
