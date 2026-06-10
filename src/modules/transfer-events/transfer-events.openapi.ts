import { extendZodWithOpenApi, type OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

const transferEventSchema = z
  .object({
    event_id: z.string().openapi({ example: 'evt_01HZXY' }),
    station_id: z.string().openapi({ example: 'station_42' }),
    amount: z.number().openapi({ example: 150.5 }),
    status: z.string().openapi({ example: 'pending' }),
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
}
