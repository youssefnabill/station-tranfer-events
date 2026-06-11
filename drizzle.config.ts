import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  dbCredentials: { url: './data/station_transfer.db' },
  schema: './src/database/schema.ts',
  out: './drizzle',
});
