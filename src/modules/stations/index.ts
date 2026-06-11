import { StationsController } from './controllers/stations.controller';
import { createStationsRouter } from './stations.routes';
import { StationsService } from './services/stations.service';
import { createStationSummaryStore } from './stores/station-summary-store.factory';
import type { StationSummaryReader } from './stores/station-summary-reader';

export interface StationsModuleDeps {
  summaryReader?: StationSummaryReader;
}

export function createStationsModule(deps: StationsModuleDeps = {}) {
  const summaryReader = deps.summaryReader ?? createStationSummaryStore();
  const service = new StationsService(summaryReader);
  const controller = new StationsController(service);
  const router = createStationsRouter(controller);
  return { router, service, controller };
}
