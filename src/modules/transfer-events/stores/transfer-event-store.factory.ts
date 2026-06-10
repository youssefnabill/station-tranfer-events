import { getDatabase } from '../../../database/connection';
import { DrizzleTransferEventStore } from './drizzle-transfer-event.store';
import { InMemoryTransferEventStore } from './in-memory-transfer-event.store';
import type { TransferEventStore } from './transfer-event-store';

export const transferEventStoreFactories = {
  sqlite: () => new DrizzleTransferEventStore(getDatabase()),
  memory: () => new InMemoryTransferEventStore(),
} satisfies Record<string, () => TransferEventStore>;

export type StoreDriver = keyof typeof transferEventStoreFactories;

export function parseStoreDriver(value: string | undefined): StoreDriver {
  const driver = value || 'sqlite';
  if (!(driver in transferEventStoreFactories)) {
    throw new Error(
      `Invalid STORE_DRIVER "${driver}". Expected one of: ${Object.keys(transferEventStoreFactories).join(', ')}`,
    );
  }
  return driver as StoreDriver;
}

export function createTransferEventStore(): TransferEventStore {
  const driver = parseStoreDriver(process.env.STORE_DRIVER);
  return transferEventStoreFactories[driver]();
}
