import type { RequestHandler } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { productDate } from '../services/calendar.service.js';
import { getProgress } from '../services/progress.service.js';

export function progressController(dependencies: AppDependencies): RequestHandler {
  return async (_req, res) => {
    res.json(await getProgress(res.locals.db, res.locals.guestId, productDate(dependencies.now())));
  };
}
