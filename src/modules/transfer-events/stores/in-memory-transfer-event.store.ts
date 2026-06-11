import { getInMemoryTransferEventsStorage } from '../../../database/in-memory/transfer-events-storage';
import type { CreateTransfersResult, TransferEvent } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';
import type { TransferEventStore } from './transfer-event-store';

export class InMemoryTransferEventStore implements TransferEventStore {
  private storage = getInMemoryTransferEventsStorage();

  async findAll(): Promise<TransferEvent[]> {
    return Array.from(this.storage.values()) as TransferEvent[];
  }

  async createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult> {
    let inserted = 0;
    let duplicates = 0;

    for (const event of events) {
      if (this.storage.has(event.event_id)) {
        duplicates++;
      } else {
        this.storage.set(event.event_id, event);
        inserted++;
      }
    }

    return { inserted, duplicates };
  }
}
