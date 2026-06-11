import { parseStoreDriver } from '../../../config/store-driver';
import { getDatabase } from '../../../database/connection';
import { DrizzleStationSummaryStore } from './drizzle-station-summary.store';
import { InMemoryStationSummaryStore } from './in-memory-station-summary.store';
import type { StationSummaryReader } from './station-summary-reader';

const stationSummaryStoreFactories = {
  sqlite: () => new DrizzleStationSummaryStore(getDatabase()),
  memory: () => new InMemoryStationSummaryStore(),
} satisfies Record<string, () => StationSummaryReader>;

export function createStationSummaryStore(): StationSummaryReader {
  const driver = parseStoreDriver(process.env.STORE_DRIVER);
  return stationSummaryStoreFactories[driver]();
}
