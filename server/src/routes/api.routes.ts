import { Router } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { requireGuest } from '../middleware/auth.js';
import { sessionController } from '../controllers/session.controller.js';
import { lessonController } from '../controllers/lesson.controller.js';
import { completionController } from '../controllers/completion.controller.js';
import { progressController } from '../controllers/progress.controller.js';
import { ApiError } from '../utils/ApiError.js';

export function createApiRoutes(dependencies: AppDependencies) {
  const router = Router();
  router.get('/health', (_req, res) => res.json({ status: 'ok', app: 'DailyWise' }));
  router.post('/session', sessionController(dependencies));

  router.use(requireGuest(dependencies));
  router.get('/today', lessonController(dependencies));
  router.get('/progress', progressController(dependencies));
  router.post('/completions', completionController(dependencies));
  router.use((_req, _res, next) =>
    next(new ApiError(404, 'That page could not be found.', 'NOT_FOUND')),
  );
  return router;
}
