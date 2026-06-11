import type { CreateTransfersResult } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';

export interface TransferEventStore {
  createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult>;
}
