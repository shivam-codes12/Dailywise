import type { RequestHandler } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { SESSION_COOKIE } from '../config/session.js';
import { findSessionGuest } from '../services/session.service.js';
import { ApiError } from '../utils/ApiError.js';

export function requireGuest(dependencies: AppDependencies): RequestHandler {
  return async (req, res, next) => {
    const token = req.cookies?.[SESSION_COOKIE];
    if (typeof token !== 'string') {
      throw new ApiError(401, 'Your guest session has ended. Please reconnect.', 'SESSION_EXPIRED');
    }
    const db = await dependencies.database();
    const guest = await findSessionGuest(db, token, dependencies.now());
    if (!guest) {
      throw new ApiError(401, 'Your guest session has ended. Please reconnect.', 'SESSION_EXPIRED');
    }
    res.locals.db = db;
    res.locals.guestId = guest._id;
    next();
  };
}
