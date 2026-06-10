import { TransferEventsController } from './controllers/transfer-events.controller';
import { createTransferEventsRouter } from './transfer-events.routes';
import { TransferEventsService } from './services/transfer-events.service';
import { createTransferEventStore } from './stores/transfer-event-store.factory';
import type { TransferEventStore } from './stores/transfer-event-store';

export interface TransferEventsModuleDeps {
  store?: TransferEventStore;
}

export function createTransferEventsModule(deps: TransferEventsModuleDeps = {}) {
  const store = deps.store ?? createTransferEventStore();
  const service = new TransferEventsService(store);
  const controller = new TransferEventsController(service);
  const router = createTransferEventsRouter(controller);
  return { router, store, service, controller };
}

export { parseStoreDriver } from './stores/transfer-event-store.factory';
