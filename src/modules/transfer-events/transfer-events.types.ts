import type { transferEvents } from '../../database/schema';

export type TransferEvent = typeof transferEvents.$inferSelect;

// Result shape returned from store.createTransfers()
export interface CreateTransfersResult {
  inserted: number;
  duplicates: number;
}
