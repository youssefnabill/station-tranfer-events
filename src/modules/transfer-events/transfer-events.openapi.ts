import { extendZodWithOpenApi, type OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { TRANSFER_EVENT_STATUS } from '../../shared/transfer-event-status';
import { transferEventsBatchSchema } from './transfers.schema';
import { apiErrorResponseSchema } from '../../openapi/schemas';

extendZodWithOpenApi(z);

const transferEventSchema = z
  .object({
    event_id: z.string().openapi({ example: 'evt_01HZXY' }),
    station_id: z.string().openapi({ example: 'station_42' }),
    amount: z.number().openapi({ example: 150.5 }),
    status: z.string().openapi({ example: TRANSFER_EVENT_STATUS.PENDING }),
    created_at: z.string().datetime().openapi({ example: '2024-01-01T00:00:00.000Z' }),
  })
  .openapi('TransferEvent');

const transferEventListResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(transferEventSchema),
});

export function registerTransferEventsPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: 'get',
    path: '/api/transfer-events',
    summary: 'List all transfer events',
    tags: ['Transfer Events'],
    responses: {
      200: {
        description: 'All transfer events',
        content: {
          'application/json': {
            schema: transferEventListResponseSchema,
          },
        },
      },
    },
  });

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
