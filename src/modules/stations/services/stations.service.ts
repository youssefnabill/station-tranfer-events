import type { StationSummaryReader } from '../stores/station-summary-reader';
import type { StationSummary } from '../stations.types';

export class StationsService {
  constructor(private summaryReader: StationSummaryReader) {}

  async getStationSummary(stationId: string): Promise<StationSummary> {
    return this.summaryReader.getStationSummary(stationId);
  }
}
