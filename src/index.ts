import { createApp } from './app';
import { env } from './config/env';
import { closeDatabase } from './database/connection';
import { parseStoreDriver } from './modules/transfer-events';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port}`);
  console.log(`Using store driver: ${parseStoreDriver(process.env.STORE_DRIVER)}`);
});

function shutdown(): void {
  console.log('\nShutting down...');
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
