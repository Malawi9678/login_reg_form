import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticationError, AuthorizationError, buildErrorResponse, ErrorMessages } from '../utils/errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      const error = new AuthenticationError(ErrorMessages.TOKEN_REQUIRED);
      const errorResponse = buildErrorResponse(error);
      res.status(error.statusCode).json(errorResponse);
      return;
    }

    jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
      if (err) {
        const error = new AuthorizationError(ErrorMessages.TOKEN_INVALID);
        const errorResponse = buildErrorResponse(error);
        res.status(error.statusCode).json(errorResponse);
        return;
      }
      
      req.user = decoded as any;
      next();
    });
  } catch (error) {
    const authError = new AuthenticationError('Authentication failed');
    const errorResponse = buildErrorResponse(authError);
    res.status(authError.statusCode).json(errorResponse);
  }
};