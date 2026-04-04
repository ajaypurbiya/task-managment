// src/controllers/auth.controller.ts
import { Request, Response, NextFunction } from 'express';

export const register = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement registration logic using auth.service
    res.status(201).json({ message: 'User registered successfully. (Not Implemented)' });
  } catch (error) {
    next(error);
  }
};

export const login = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement login logic using auth.service
    res.status(200).json({ message: 'User logged in. (Not Implemented)', accessToken: '...', refreshToken: '...' });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement token refresh logic
    res.status(200).json({ message: 'Token refreshed. (Not Implemented)', accessToken: '...' });
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement logout logic (e.g., blacklist refresh token)
    res.status(200).json({ message: 'User logged out. (Not Implemented)' });
  } catch (error) {
    next(error);
  }
};