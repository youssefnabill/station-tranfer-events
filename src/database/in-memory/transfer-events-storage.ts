export interface InMemoryTransferEvent {
  event_id: string;
  station_id: string;
  amount: number;
  status: string;
  created_at: string;
}

let storage: Map<string, InMemoryTransferEvent> | null = null;

export function getInMemoryTransferEventsStorage(): Map<string, InMemoryTransferEvent> {
  if (!storage) {
    storage = new Map();
  }
  return storage;
}
