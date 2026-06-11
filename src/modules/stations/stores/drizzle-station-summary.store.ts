import { and, count, eq, sum } from 'drizzle-orm';
import type { BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import { transferEvents } from '../../../database/schema';
import { TRANSFER_EVENT_STATUS } from '../../../shared/transfer-event-status';
import type { StationSummary } from '../stations.types';
import type { StationSummaryReader } from './station-summary-reader';

export class DrizzleStationSummaryStore implements StationSummaryReader {
  constructor(private readonly db: BunSQLiteDatabase) {}

  async getStationSummary(stationId: string): Promise<StationSummary> {
    const stationFilter = eq(transferEvents.station_id, stationId);

    const [countRow] = await this.db
      .select({ events_count: count() })
      .from(transferEvents)
      .where(stationFilter);

    const [amountRow] = await this.db
      .select({ total_approved_amount: sum(transferEvents.amount) })
      .from(transferEvents)
      .where(and(stationFilter, eq(transferEvents.status, TRANSFER_EVENT_STATUS.APPROVED)));

    return {
      station_id: stationId,
      events_count: countRow?.events_count ?? 0,
      total_approved_amount: Number(amountRow?.total_approved_amount ?? 0),
    };
  }
}
