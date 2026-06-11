import type { StationSummary } from '../stations.types';

export interface StationSummaryReader {
  getStationSummary(stationId: string): Promise<StationSummary>;
}
