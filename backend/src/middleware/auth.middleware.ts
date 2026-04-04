// src/middleware/auth.middleware.ts

import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../error/errors';
import { verifyAccessToken } from '../services/jwt';

// Extend the Request type to include user information
declare global {
  namespace Express {
    interface Request {
      userId?: string; // Or a more detailed user object if needed
    }
  }
}

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('No token provided or invalid format.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token as string);
    // The payload should contain user information, like the user ID.
    // Here we assume it has a 'sub' (subject) claim with the user ID.
    req.userId = (payload.sub as string) ?? undefined;
    next();
  } catch (error) {
    // This will catch expired tokens or invalid signatures
    return next(new UnauthorizedError('Invalid or expired token.'));
  }
};