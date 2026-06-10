import type { CreateTransfersResult, TransferEvent } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';

export interface TransferEventStore {
  findAll(): Promise<TransferEvent[]>;
  createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult>;
}
