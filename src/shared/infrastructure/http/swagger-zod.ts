import type { ApiBodyOptions } from '@nestjs/swagger';
import { z, type ZodType } from 'zod';

type SwaggerSchemaObject = Exclude<
  Extract<ApiBodyOptions, { schema: unknown }>['schema'],
  { $ref: string }
>;

export function zodToSwaggerSchema(schema: ZodType): SwaggerSchemaObject {
  const { $schema: _, ...rest } = z.toJSONSchema(schema) as Record<
    string,
    unknown
  >;
  return rest as SwaggerSchemaObject;
}
