import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { BadRequestError } from './error/errors';

export const validate = (schema: AnyZodObject) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      const message = error instanceof ZodError ? error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ') : 'Validation Error';
      next(new BadRequestError(message));
    }
  };