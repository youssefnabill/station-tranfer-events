import type { Request, Response } from 'express';
import { sendSuccess } from '../../../utils/response';
import type { TransferEventsService } from '../services/transfer-events.service';

export class TransferEventsController {
  constructor(private service: TransferEventsService) {}

  getAll = async (_req: Request, res: Response): Promise<void> => {
    const events = await this.service.getAll();
    sendSuccess(res, events);
  };

  createTransfers = async (req: Request, res: Response): Promise<void> => {
    const result = await this.service.createTransfers(req.body.events);
    sendSuccess(res, {
      inserted: result.inserted,
      duplicates: result.duplicates,
    });
  };
}
