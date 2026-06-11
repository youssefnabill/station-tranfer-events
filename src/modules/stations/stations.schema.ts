import { z } from 'zod';

export const stationIdParamSchema = z.object({
  station_id: z.string().trim().min(1, { message: 'station_id is required' }),
});
