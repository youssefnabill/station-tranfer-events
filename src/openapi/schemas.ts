import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export const apiErrorResponseSchema = z
  .object({
    success: z.literal(false),
    message: z.string().openapi({ example: 'Validation failed' }),
    errors: z
      .array(
        z.object({
          path: z.array(z.union([z.string(), z.number()])),
          message: z.string(),
        }),
      )
      .optional(),
  })
  .openapi('ApiErrorResponse');
