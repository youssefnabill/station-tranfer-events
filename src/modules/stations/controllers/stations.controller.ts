import type { Request, Response } from 'express';
import { sendSuccess } from '../../../utils/response';
import type { StationsService } from '../services/stations.service';

export class StationsController {
  constructor(private service: StationsService) {}

  getStationSummary = async (req: Request, res: Response): Promise<void> => {
    const summary = await this.service.getStationSummary(req.params.station_id);
    sendSuccess(res, summary);
  };
}
