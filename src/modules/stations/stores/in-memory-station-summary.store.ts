import { getInMemoryTransferEventsStorage } from '../../../database/in-memory/transfer-events-storage';
import { TRANSFER_EVENT_STATUS } from '../../../shared/transfer-event-status';
import { fromCents } from '../../../utils/money';
import type { StationSummary } from '../stations.types';
import type { StationSummaryReader } from './station-summary-reader';

export class InMemoryStationSummaryStore implements StationSummaryReader {
  async getStationSummary(stationId: string): Promise<StationSummary> {
    const events = Array.from(getInMemoryTransferEventsStorage().values()).filter(
      e => e.station_id === stationId,
    );

    return {
      station_id: stationId,
      events_count: events.length,
      total_approved_amount: fromCents(
        events
          .filter(e => e.status === TRANSFER_EVENT_STATUS.APPROVED)
          .reduce((sum, e) => sum + e.amount_cents, 0),
      ),
    };
  }
}
