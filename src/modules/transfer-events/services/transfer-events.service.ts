import type { TransferEventStore } from '../stores/transfer-event-store';
import type { CreateTransfersResult, TransferEvent } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';

export class TransferEventsService {
  constructor(private store: TransferEventStore) {}

  async getAll(): Promise<TransferEvent[]> {
    return this.store.findAll();
  }

  async createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult> {
    return this.store.createTransfers(events);
  }
}
