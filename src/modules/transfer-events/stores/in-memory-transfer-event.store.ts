import type { TransferEvent } from '../transfer-events.types';
import type { TransferEventStore } from './transfer-event-store';

export class InMemoryTransferEventStore implements TransferEventStore {
  async findAll(): Promise<TransferEvent[]> {
    return [];
  }
}
