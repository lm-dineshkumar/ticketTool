import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { ApiResponse } from '../utils/response';

/**
 * JWT Authentication Middleware
 * Extracts and verifies the Bearer token from the Authorization header.
 * Sets req.user with the decoded payload.
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            ApiResponse.unauthorized(res, 'No token provided. Please include Authorization: Bearer <token>');
            return;
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            ApiResponse.unauthorized(res, 'Token is malformed');
            return;
        }

        const decoded = verifyAccessToken(token);

        req.user = {
            id: decoded.id,
            email: decoded.email,
        };

        next();
    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            ApiResponse.unauthorized(res, 'Token has expired. Please refresh your token.');
            return;
        }
        if (error.name === 'JsonWebTokenError') {
            ApiResponse.unauthorized(res, 'Invalid token');
            return;
        }
        ApiResponse.error(res, 'Authentication failed');
    }
}

/**
 * Optional auth — sets req.user if token present, but does not block request
 */
export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            if (token) {
                const decoded = verifyAccessToken(token);
                req.user = { id: decoded.id, email: decoded.email };
            }
        }
    } catch {
        // Silently ignore, user remains undefined
    }
    next();
}
