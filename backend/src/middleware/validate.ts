// src/middleware/validate.ts
import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { BadRequestError } from '../error/errors';

export const validate = (schema: AnyZodObject) => (req: Request, _res: Response, next: NextFunction) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      // Combine all Zod issues into a single error message
      const errorMessage = error.errors.map((e) => e.message).join(', ');
      return next(new BadRequestError(errorMessage));
    }
    next(error);
  }
};