import { desc, inArray } from 'drizzle-orm';
import type { BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import { transferEvents } from '../../../database/schema';
import type { CreateTransfersResult, TransferEvent } from '../transfer-events.types';
import type { TransferEventInput } from '../transfers.schema';
import type { TransferEventStore } from './transfer-event-store';

export class DrizzleTransferEventStore implements TransferEventStore {
  constructor(private readonly db: BunSQLiteDatabase) {}

  async findAll(): Promise<TransferEvent[]> {
    return this.db.select().from(transferEvents).orderBy(desc(transferEvents.created_at)).all();
  }

  async createTransfers(events: TransferEventInput[]): Promise<CreateTransfersResult> {
    // Step 1: Deduplicate intra-request (first wins for same event_id)
    const seen = new Map<string, TransferEventInput>();
    for (const event of events) {
      if (!seen.has(event.event_id)) {
        seen.set(event.event_id, event);
      }
    }
    const uniqueEvents = Array.from(seen.values());
    const intraDuplicates = events.length - uniqueEvents.length;

    // Step 2: Query which event_ids already exist in the DB
    const allEventIds = uniqueEvents.map(e => e.event_id);
    const existing = this.db
      .select({ id: transferEvents.event_id })
      .from(transferEvents)
      .where(inArray(transferEvents.event_id, allEventIds))
      .all();
    const existingIds = new Set(existing.map(r => r.id));
    const newEvents = uniqueEvents.filter(e => !existingIds.has(e.event_id));
    const interDuplicates = uniqueEvents.length - newEvents.length;

    // Step 3: Insert only new events (ON CONFLICT DO NOTHING handles race safety)
    if (newEvents.length > 0) {
      this.db.insert(transferEvents)
        .values(newEvents)
        .onConflictDoNothing()
        .run();
    }

    return {
      inserted: newEvents.length,
      duplicates: intraDuplicates + interDuplicates,
    };
  }
}
