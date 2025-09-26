import { Request, Response, NextFunction } from 'express';
import { AppError, buildErrorResponse } from '../utils/errorHandler';

export const errorHandler = (
  err: AppError | Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  // Log error for debugging
  console.error(`[${new Date().toISOString()}] Error:`, {
    message: err.message,
    stack: err.stack,
    ...(err instanceof AppError && {
      code: err.code,
      statusCode: err.statusCode,
      field: err.field,
      details: err.details
    })
  });

  // Build error response
  const errorResponse = buildErrorResponse(err, isDevelopment);
  const statusCode = err instanceof AppError ? err.statusCode : 500;

  res.status(statusCode).json(errorResponse);
};