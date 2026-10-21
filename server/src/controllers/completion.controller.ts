import type { RequestHandler } from 'express';
import type { AppDependencies } from '../config/dependencies.js';
import { submissionSchema } from '../validators/completion.schema.js';
import { submitCompletion } from '../services/completion.service.js';
import { ApiError } from '../utils/ApiError.js';

export function completionController(dependencies: AppDependencies): RequestHandler {
  return async (req, res) => {
    const parsed = submissionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(
        400,
        'Please choose one answer for each of the three questions.',
        'INVALID_ANSWERS',
      );
    }
    const result = await submitCompletion(
      res.locals.db,
      res.locals.guestId,
      parsed.data,
      dependencies.now,
    );
    res.status(result.alreadyCompleted ? 200 : 201).json(result);
  };
}
