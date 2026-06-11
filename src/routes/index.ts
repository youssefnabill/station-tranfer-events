import { Router } from 'express';
import { createAppDependencies } from '../container';
import docsRoutes from './docs.routes';

const router = Router();
const deps = createAppDependencies();

router.use(docsRoutes);
router.use('/transfer-events', deps.transferEvents.router);
router.use('/stations', deps.stations.router);

export default router;
