import type { RequestHandler } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { SESSION_COOKIE, SESSION_DURATION_MS } from '../config/session.js';
import { createOrResumeSession } from '../services/session.service.js';

export function sessionController(dependencies: AppDependencies): RequestHandler {
  return async (req, res) => {
    const db = await dependencies.database();
    const result = await createOrResumeSession(
      db,
      req.cookies?.[SESSION_COOKIE],
      dependencies.now(),
    );
    if (result.token) {
      res.cookie(SESSION_COOKIE, result.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: dependencies.production,
        maxAge: SESSION_DURATION_MS,
        path: '/',
      });
    }
    res.status(result.token ? 201 : 200).json({
      guestId: result.guest._id,
      expiresAt: result.guest.expiresAt.toISOString(),
    });
  };
}
