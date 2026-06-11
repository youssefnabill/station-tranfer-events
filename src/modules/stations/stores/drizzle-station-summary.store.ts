import { and, count, eq, sum } from 'drizzle-orm';
import type { BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import { transferEvents } from '../../../database/schema';
import { TRANSFER_EVENT_STATUS } from '../../../shared/transfer-event-status';
import { fromCents } from '../../../utils/money';
import type { StationSummary } from '../stations.types';
import type { StationSummaryReader } from './station-summary-reader';

export class DrizzleStationSummaryStore implements StationSummaryReader {
  constructor(private readonly db: BunSQLiteDatabase) {}

  async getStationSummary(stationId: string): Promise<StationSummary> {
    const stationFilter = eq(transferEvents.station_id, stationId);

    return this.db.transaction(tx => {
      const [countRow] = tx
        .select({ events_count: count() })
        .from(transferEvents)
        .where(stationFilter)
        .all();

      const [amountRow] = tx
        .select({ approved_cents: sum(transferEvents.amount_cents) })
        .from(transferEvents)
        .where(and(stationFilter, eq(transferEvents.status, TRANSFER_EVENT_STATUS.APPROVED)))
        .all();

      return {
        station_id: stationId,
        events_count: countRow?.events_count ?? 0,
        total_approved_amount: fromCents(Number(amountRow?.approved_cents ?? 0)),
      };
    });
  }
}
