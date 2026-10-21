import type { RequestHandler } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { ApiError } from '../utils/ApiError.js';

export const apiHeaders: RequestHandler = (_req, res, next) => {
  res.set({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
  });
  next();
};

export function requireSameOrigin(dependencies: AppDependencies): RequestHandler {
  return (req, _res, next) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const origin = req.get('origin');
      const allowed =
        dependencies.origin ||
        (!dependencies.production ? `${req.protocol}://${req.get('host')}` : undefined);
      if ((origin && origin !== allowed) || req.get('sec-fetch-site') === 'cross-site') {
        return next(new ApiError(403, 'This request must come from DailyWise.', 'INVALID_ORIGIN'));
      }
    }
    next();
  };
}
