import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/response';

/**
 * Global Error Handling Middleware
 * Catches unhandled errors and returns a standardized JSON response.
 */
export function errorMiddleware(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    console.error('Unhandled error:', err);

    const statusCode = (err as any).statusCode || 500;
    const message =
        process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message || 'Internal server error';

    ApiResponse.error(res, message, statusCode);
}

/**
 * 404 Not Found handler for unmatched routes
 */
export function notFoundMiddleware(req: Request, res: Response): void {
    ApiResponse.notFound(res, `Route ${req.method} ${req.originalUrl} not found`);
}
