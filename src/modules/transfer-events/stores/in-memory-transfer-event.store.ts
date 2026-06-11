import {
  getInMemoryTransferEventsStorage,
  withInMemoryStorageLock,
} from '../../../database/in-memory/transfer-events-storage';
import { toCents } from '../../../utils/money';
import type { CreateTransfersResult } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';
import type { TransferEventStore } from './transfer-event-store';

export class InMemoryTransferEventStore implements TransferEventStore {
  private storage = getInMemoryTransferEventsStorage();

  async createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult> {
    return withInMemoryStorageLock(() => {
      let inserted = 0;
      let duplicates = 0;

      for (const event of events) {
        if (this.storage.has(event.event_id)) {
          duplicates++;
        } else {
          const { amount, ...rest } = event;
          this.storage.set(event.event_id, { ...rest, amount_cents: toCents(amount) });
          inserted++;
        }
      }

      return { inserted, duplicates };
    });
  }
}
