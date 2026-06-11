export interface InMemoryTransferEvent {
  event_id: string;
  station_id: string;
  amount_cents: number;
  status: string;
  created_at: string;
}

let storage: Map<string, InMemoryTransferEvent> | null = null;
let lock = Promise.resolve();

export async function withInMemoryStorageLock<T>(
  fn: () => T | Promise<T>,
): Promise<T> {
  const run = lock.then(() => fn());
  lock = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function getInMemoryTransferEventsStorage(): Map<string, InMemoryTransferEvent> {
  if (!storage) {
    storage = new Map();
  }
  return storage;
}
