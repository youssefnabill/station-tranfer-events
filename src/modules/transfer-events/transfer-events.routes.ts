import { Router } from 'express';
import type { TransferEventsController } from './controllers/transfer-events.controller';

export function createTransferEventsRouter(controller: TransferEventsController): Router {
  const router = Router();

  router.get('/', controller.getAll);
  
  return router;
}
