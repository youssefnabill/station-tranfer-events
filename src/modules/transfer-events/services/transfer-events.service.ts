import type { TransferEventStore } from '../stores/transfer-event-store';
import type { TransferEvent } from '../transfer-events.types';

export class TransferEventsService {
  constructor(private store: TransferEventStore) {}

  async getAll(): Promise<TransferEvent[]> {
    return this.store.findAll();
  }
}
