import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ApiResponse } from '../utils/response';

/**
 * Zod Validation Middleware Factory
 * 
 * Validates req.body against the provided Zod schema.
 * Returns 400 with structured errors on failure.
 * 
 * Usage:
 *   router.post('/users', validate(createUserSchema), handler)
 */
export function validate(schema: ZodSchema) {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const formattedErrors = error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                }));

                ApiResponse.badRequest(res, 'Validation failed', formattedErrors);
                return;
            }
            ApiResponse.error(res, 'Validation error');
        }
    };
}
