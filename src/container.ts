import { createStationsModule } from './modules/stations';
import { createTransferEventsModule } from './modules/transfer-events';

export interface AppDependencies {
  transferEvents: ReturnType<typeof createTransferEventsModule>;
  stations: ReturnType<typeof createStationsModule>;
}

export function createAppDependencies(): AppDependencies {
  const transferEvents = createTransferEventsModule();
  const stations = createStationsModule();
  return { transferEvents, stations };
}
