import { z } from 'zod';

// Schema for a single transfer event in the batch
export const transferEventInputSchema = z.object({
  event_id: z.string().min(1, { message: 'event_id is required' }),
  station_id: z.string().min(1, { message: 'station_id is required' }),
  amount: z.number().nonnegative({ message: 'amount must be a non-negative number' }),
  status: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.string().min(1, { message: 'status is required' })),
  created_at: z
    .string()
    .datetime({ offset: true, message: 'created_at must be a valid ISO8601 datetime' }),
});

export const transferEventsBatchSchema = z.object({
  events: z
    .array(transferEventInputSchema)
    .min(1, { message: 'events array must not be empty' })
    .max(1000, { message: 'events array must not exceed 1000 items' }),
});

export type TransferEventInput = z.infer<typeof transferEventInputSchema>;
