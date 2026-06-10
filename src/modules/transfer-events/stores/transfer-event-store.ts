import type { TransferEvent } from '../transfer-events.types';

export interface TransferEventStore {
  findAll(): Promise<TransferEvent[]>;
}
