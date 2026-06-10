import { desc } from 'drizzle-orm';
import type { BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import { transferEvents } from '../../../database/schema';
import type { TransferEvent } from '../transfer-events.types';
import type { TransferEventStore } from './transfer-event-store';

export class DrizzleTransferEventStore implements TransferEventStore {
  constructor(private readonly db: BunSQLiteDatabase) {}

  async findAll(): Promise<TransferEvent[]> {
    return this.db.select().from(transferEvents).orderBy(desc(transferEvents.created_at)).all();
  }
}
