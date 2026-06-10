import type { Response } from 'express';
import type { ApiResponse, ValidationIssue } from '../shared/types/api';

export function sendSuccess<T>(res: Response, data: T, status = 200): void {
  const response: ApiResponse<T> = { success: true, data };
  res.status(status).json(response);
}

export function sendCreated<T>(res: Response, data: T): void {
  sendSuccess(res, data, 201);
}

export function sendError(
  res: Response,
  message: string,
  status: number,
  errors?: ValidationIssue[],
): void {
  const response: ApiResponse<undefined> = { success: false, message };
  if (errors) response.errors = errors;
  res.status(status).json(response);
}
