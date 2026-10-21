import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../utils/ApiError.js';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.status).json({ message: error.message, code: error.code });
    return;
  }
  if (error instanceof SyntaxError || error?.type === 'entity.too.large') {
    res
      .status(400)
      .json({ message: 'Please send a valid, small request.', code: 'INVALID_REQUEST' });
    return;
  }
  // Driver errors may contain connection details. Log only the error type.
  console.error('DailyWise request failed:', error instanceof Error ? error.name : 'UnknownError');
  res.status(503).json({
    message:
      'We could not connect right now. Your reward has not been confirmed. Please try again.',
    code: 'SERVICE_UNAVAILABLE',
  });
};
