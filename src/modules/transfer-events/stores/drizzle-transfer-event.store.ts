import type { Changes } from 'bun:sqlite';
import { inArray } from 'drizzle-orm';
import type { BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import { transferEvents } from '../../../database/schema';
import { toCents } from '../../../utils/money';
import type { CreateTransfersResult } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';
import type { TransferEventStore } from './transfer-event-store';

export class DrizzleTransferEventStore implements TransferEventStore {
  constructor(private readonly db: BunSQLiteDatabase) {}

  async createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult> {
    //Deduplicate intra-request (first wins for same event_id)
    const seen = new Map<string, TransferEventInput>();
    for (const event of events) {
      if (!seen.has(event.event_id)) {
        seen.set(event.event_id, event);
      }
    }
    const uniqueEvents = Array.from(seen.values());

    //Query which event_ids already exist in the DB
    const allEventIds = uniqueEvents.map(e => e.event_id);
    const existing = this.db
      .select({ id: transferEvents.event_id })
      .from(transferEvents)
      .where(inArray(transferEvents.event_id, allEventIds))
      .all();
    const existingIds = new Set(existing.map(r => r.id));
    const newEvents = uniqueEvents.filter(e => !existingIds.has(e.event_id));

    //Insert only new events (ON CONFLICT DO NOTHING handles race safety)
    let inserted = 0;
    if (newEvents.length > 0) {
      const result = this.db.insert(transferEvents)
        .values(newEvents.map(({ amount, ...event }) => ({
          ...event,
          amount_cents: toCents(amount),
        })))
        .onConflictDoNothing()
        .run() as unknown as Changes;
      inserted = result.changes;
    }

    return {
      inserted,
      duplicates: events.length - inserted,
    };
  }
}
