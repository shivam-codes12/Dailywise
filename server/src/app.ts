import express from 'express';
import cookieParser from 'cookie-parser';
import { resolveDependencies, type AppOptions } from './config/dependencies.js';
import { apiHeaders, requireSameOrigin } from './middleware/security.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createApiRoutes } from './routes/api.routes.js';

export function createApp(options: AppOptions = {}) {
  const app = express();
  const dependencies = resolveDependencies(options);
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use('/api', apiHeaders);
  app.use(express.json({ limit: '8kb' }), cookieParser());
  app.use('/api', requireSameOrigin(dependencies), createApiRoutes(dependencies));
  app.use(errorHandler);
  return app;
}
