import { Router } from 'express';
import { validate } from '../../middleware/validate';
import type { StationsController } from './controllers/stations.controller';
import { stationIdParamSchema } from './stations.schema';

export function createStationsRouter(controller: StationsController): Router {
  const router = Router();

  router.get(
    '/:station_id/summary',
    validate({ params: stationIdParamSchema }),
    controller.getStationSummary,
  );

  return router;
}
