import 'express-async-errors';
import express from 'express';
import routes from './routes';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
