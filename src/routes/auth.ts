import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { 
  registerValidation, 
  loginValidation, 
  handleValidationErrors 
} from '../middleware/validation';
import {
  AppError,
  ConflictError,
  AuthenticationError,
  NotFoundError,
  DatabaseError,
  buildSuccessResponse,
  ErrorMessages
} from '../utils/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Async wrapper to handle errors
const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Register endpoint
router.post('/register', 
  registerValidation, 
  handleValidationErrors, 
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email, name, password } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { email }
    });

    if (existingUser) {
      throw new ConflictError(ErrorMessages.USER_ALREADY_EXISTS, 'email');
    }

    // Simple password length check only (detailed validation handled by frontend)
    if (password.length < 8) {
      throw new AppError('Password must be at least 8 characters long', 400, 'VALIDATION_ERROR', 'password');
    }

    try {
      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          username: email, // Use email as username for simplicity
          password: hashedPassword,
          firstName: name,
          lastName: null,
        },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          createdAt: true,
        }
      });

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user.id, 
          email: user.email, 
          name: user.firstName
        },
        process.env.JWT_SECRET!,
        { expiresIn: '7d' }
      );

      const response = buildSuccessResponse({
        user: {
          id: user.id,
          email: user.email,
          name: user.firstName,
          createdAt: user.createdAt,
        },
        token
      }, 'User registered successfully');

      res.status(201).json(response);

    } catch (error: any) {
      if (error.code === 'P2002') { // Prisma unique constraint error
        throw new ConflictError('A user with this email already exists', 'email');
      }
      throw new DatabaseError('Failed to create user account');
    }
  })
);

// Login endpoint
router.post('/login', 
  loginValidation, 
  handleValidationErrors, 
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new AuthenticationError(ErrorMessages.INVALID_CREDENTIALS);
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      throw new AuthenticationError(ErrorMessages.INVALID_CREDENTIALS);
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        name: user.firstName
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    const response = buildSuccessResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.firstName,
        createdAt: user.createdAt,
      },
      token
    }, 'Login successful');

    res.json(response);
  })
);

// Get current user profile (protected route)
router.get('/profile', 
  authenticateToken, 
  asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) {
      throw new NotFoundError(ErrorMessages.USER_NOT_FOUND);
    }

    const response = buildSuccessResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.firstName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }
    });

    res.json(response);
  })
);

export default router;