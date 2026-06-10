import { createTransferEventsModule } from './modules/transfer-events';

export interface AppDependencies {
  transferEvents: ReturnType<typeof createTransferEventsModule>;
}

export function createAppDependencies(): AppDependencies {
  const transferEvents = createTransferEventsModule();
  return { transferEvents };
}
