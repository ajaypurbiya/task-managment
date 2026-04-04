import { Request } from 'express';

// Extend the Express Request interface for global use
declare global {
  namespace Express {
    export interface Request {
      userId?: string;
    }
  }
}

// For explicit type usage in handlers
export interface AuthenticatedRequest extends Request {
  userId?: string;
}