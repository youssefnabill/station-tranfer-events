import { extendZodWithOpenApi, type OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { TRANSFER_EVENT_STATUS } from '../../shared/transfer-event-status';
import { apiErrorResponseSchema } from '../../openapi/schemas';
import { stationIdParamSchema } from './stations.schema';

extendZodWithOpenApi(z);

const stationSummarySchema = z
  .object({
    station_id: z.string().openapi({ example: 'S1' }),
    events_count: z.number().int().openapi({
      example: 12,
      description: 'Count of all stored events for this station, regardless of status.',
    }),
    total_approved_amount: z.number().openapi({
      example: 450.25,
      description: `Sum of amount for events with status "${TRANSFER_EVENT_STATUS.APPROVED}" only.`,
    }),
  })
  .openapi('StationSummary');

const stationSummaryResponseSchema = z.object({
  success: z.literal(true),
  data: stationSummarySchema,
});

export function registerStationsPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: 'get',
    path: '/api/stations/{station_id}/summary',
    summary: 'Get station transfer summary',
    description:
      'Returns aggregated transfer event data for a station. ' +
      'events_count includes all stored events regardless of status. ' +
      `total_approved_amount sums only events with status "${TRANSFER_EVENT_STATUS.APPROVED}".`,
    tags: ['Stations'],
    request: {
      params: stationIdParamSchema,
    },
    responses: {
      200: {
        description: 'Station summary (returns zeros when no events exist for the station)',
        content: {
          'application/json': {
            schema: stationSummaryResponseSchema,
          },
        },
      },
      400: {
        description: 'Invalid station_id parameter',
        content: {
          'application/json': {
            schema: apiErrorResponseSchema,
          },
        },
      },
    },
  });
}
