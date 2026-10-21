import type { RequestHandler } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { getToday } from '../services/lesson.service.js';

export function lessonController(dependencies: AppDependencies): RequestHandler {
  return async (_req, res) => {
    res.json(await getToday(res.locals.db, res.locals.guestId, dependencies.now()));
  };
}
