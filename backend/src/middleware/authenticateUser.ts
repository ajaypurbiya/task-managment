import { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../error/express';
import { UnauthorizedError } from '../error/errors';

export const authenticateUser = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) {
    return next(new UnauthorizedError('Authentication required. Please provide x-user-id header.'));
  }
  req.userId = userId;
  next();
};