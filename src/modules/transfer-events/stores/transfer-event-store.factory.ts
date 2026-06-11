import { parseStoreDriver } from '../../../config/store-driver';
import { getDatabase } from '../../../database/connection';
import { DrizzleTransferEventStore } from './drizzle-transfer-event.store';
import { InMemoryTransferEventStore } from './in-memory-transfer-event.store';
import type { TransferEventStore } from './transfer-event-store';

export const transferEventStoreFactories = {
  sqlite: () => new DrizzleTransferEventStore(getDatabase()),
  memory: () => new InMemoryTransferEventStore(),
} satisfies Record<string, () => TransferEventStore>;

export function createTransferEventStore(): TransferEventStore {
  const driver = parseStoreDriver(process.env.STORE_DRIVER);
  return transferEventStoreFactories[driver]();
}
