import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponse } from '../utils/response';

const authService = new AuthService();

export class AuthController {
    async register(req: Request, res: Response): Promise<void> {
        try {
            const result = await authService.register(req.body);
            ApiResponse.created(res, result, 'Registration successful');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            console.error('Register error:', error);
            ApiResponse.error(res, 'Registration failed');
        }
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const result = await authService.login(req.body);
            ApiResponse.success(res, result, 'Login successful');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            console.error('Login error:', error);
            ApiResponse.error(res, 'Login failed');
        }
    }

    async refreshToken(req: Request, res: Response): Promise<void> {
        try {
            const { refreshToken } = req.body;
            const result = await authService.refreshToken(refreshToken);
            ApiResponse.success(res, result, 'Token refreshed');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Token refresh failed');
        }
    }

    async getProfile(req: Request, res: Response): Promise<void> {
        try {
            const result = await authService.getProfile(req.user!.id);
            ApiResponse.success(res, result);
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Failed to get profile');
        }
    }
}
