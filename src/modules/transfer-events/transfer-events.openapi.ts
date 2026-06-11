import { extendZodWithOpenApi, type OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { transferEventsBatchSchema } from './transfers.schema';
import { apiErrorResponseSchema } from '../../openapi/schemas';

extendZodWithOpenApi(z);

export function registerTransferEventsPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: 'post',
    path: '/api/transfer-events/transfers',
    summary: 'Batch insert transfer events',
    description: 'Accepts an array of transfer events. Idempotent by event_id. Returns inserted and duplicate counts.',
    tags: ['Transfer Events'],
    request: {
      body: {
        content: {
          'application/json': {
            schema: transferEventsBatchSchema,
          },
        },
      },
    },
    responses: {
      200: {
        description: 'Batch processed; returns inserted and duplicate counts',
        content: {
          'application/json': {
            schema: z.object({
              success: z.literal(true),
              data: z.object({
                inserted: z.number(),
                duplicates: z.number(),
              }),
            }),
          },
        },
      },
      400: {
        description: 'Invalid payload — entire batch rejected',
        content: {
          'application/json': {
            schema: apiErrorResponseSchema,
          },
        },
      },
    },
  });
}
