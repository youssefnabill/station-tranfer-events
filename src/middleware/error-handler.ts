import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { NotFoundError, ValidationError } from '../shared/types/api';
import { sendError } from '../utils/response';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error('[Error]', err.message);

  if (err instanceof ZodError) {
    sendError(res, 'Validation failed', 400, err.issues.map((issue) => ({
      path: issue.path as (string | number)[],
      message: issue.message,
    })));
    return;
  }

  if (err instanceof NotFoundError) {
    sendError(res, err.message, 404);
    return;
  }

  if (err instanceof ValidationError) {
    sendError(res, err.message, 400);
    return;
  }

  sendError(res, 'Internal server error', 500);
}
