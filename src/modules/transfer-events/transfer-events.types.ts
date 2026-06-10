import type { transferEvents } from '../../database/schema';

export type TransferEvent = typeof transferEvents.$inferSelect;
