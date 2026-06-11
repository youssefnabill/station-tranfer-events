import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const transferEvents = sqliteTable(
  'transfer_events',
  {
    event_id: text().primaryKey(),
    station_id: text().notNull(),
    amount_cents: integer().notNull(),
    status: text().notNull(),
    created_at: text().notNull().default(sql`(datetime('now'))`),
  },
  table => [
    index('transfer_events_station_id_status_idx').on(table.station_id, table.status),
  ],
);
