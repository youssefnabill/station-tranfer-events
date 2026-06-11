import { Router } from 'express';
import type { AppDependencies } from '../container';
import docsRoutes from './docs.routes';

export function createRoutes(deps: AppDependencies): Router {
  const router = Router();

  router.use(docsRoutes);
  router.use('/transfer-events', deps.transferEvents.router);
  router.use('/stations', deps.stations.router);

  return router;
}
