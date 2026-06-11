import 'express-async-errors';
import express, { type Express } from 'express';
import { createAppDependencies, type AppDependencies } from './container';
import { createRoutes } from './routes';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';

export function createApp(deps: AppDependencies = createAppDependencies()): Express {
  const app = express();

  app.use(express.json({ limit: '1mb' }));
  app.use('/api', createRoutes(deps));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
