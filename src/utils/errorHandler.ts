export interface ApiError {
  code: string;
  message: string;
  field?: string;
  details?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: ApiError | ApiError[];
  timestamp?: string;
}

export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public field?: string;
  public details?: any;
  public isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    field?: string,
    details?: any
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.field = field;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, field?: string, details?: any) {
    super(message, 400, 'VALIDATION_ERROR', field, details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND_ERROR');
  }
}

export class ConflictError extends AppError {
  constructor(message: string, field?: string) {
    super(message, 409, 'CONFLICT_ERROR', field);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT_ERROR');
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, 'DATABASE_ERROR');
  }
}

// Error response builder
export function buildErrorResponse(
  error: AppError | Error,
  includeStack: boolean = false
): ApiResponse {
  const timestamp = new Date().toISOString();

  if (error instanceof AppError) {
    return {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        field: error.field,
        details: error.details
      },
      timestamp,
      ...(includeStack && { stack: error.stack })
    };
  }

  // Handle unknown errors
  return {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    },
    timestamp,
    ...(includeStack && { stack: error.stack })
  };
}

// Success response builder
export function buildSuccessResponse<T>(
  data?: T,
  message?: string
): ApiResponse<T> {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  };
}

// Common error messages
export const ErrorMessages = {
  // Authentication & Authorization
  INVALID_CREDENTIALS: 'Invalid email or password',
  TOKEN_REQUIRED: 'Access token is required',
  TOKEN_INVALID: 'Invalid or expired token',
  ACCESS_DENIED: 'Access denied',
  
  // User Management
  USER_NOT_FOUND: 'User not found',
  USER_ALREADY_EXISTS: 'User with this email already exists',
  USERNAME_TAKEN: 'Username is already taken',
  
  // Password
  PASSWORD_TOO_WEAK: 'Password does not meet security requirements',
  PASSWORD_MISMATCH: 'Password confirmation does not match',
  CURRENT_PASSWORD_WRONG: 'Current password is incorrect',
  
  // Validation
  VALIDATION_FAILED: 'Validation failed',
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please provide a valid email address',
  INVALID_FORMAT: 'Invalid format',
  
  // General
  INTERNAL_ERROR: 'Internal server error',
  RESOURCE_NOT_FOUND: 'Requested resource not found',
  OPERATION_FAILED: 'Operation failed',
  NETWORK_ERROR: 'Network error occurred',
  
  // Rate Limiting
  TOO_MANY_REQUESTS: 'Too many requests. Please try again later',
  TOO_MANY_LOGIN_ATTEMPTS: 'Too many login attempts. Please try again later',
} as const;