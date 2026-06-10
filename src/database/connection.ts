import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import type { BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import { env } from '../config/env';
import { runMigrations } from './migrate';

let db: BunSQLiteDatabase | null = null;
let rawDb: Database | null = null;

export function getDatabase(): BunSQLiteDatabase {
  if (!db) {
    rawDb = new Database(env.dbPath, { create: true });
    db = drizzle({ client: rawDb });
    runMigrations(db);
  }
  return db;
}

export function closeDatabase(): void {
  if (rawDb) {
    rawDb.close();
    rawDb = null;
    db = null;
  }
}
