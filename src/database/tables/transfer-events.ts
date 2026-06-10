import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const transferEvents = sqliteTable('transfer_events', {
  event_id: text().primaryKey(),
  station_id: text().notNull(),
  amount: real().notNull(),
  status: text().notNull(),
  created_at: text().notNull().default(sql`(datetime('now'))`),
});
