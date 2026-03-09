import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
    registerSchema,
    loginSchema,
    refreshTokenSchema,
} from '../validators/auth.validator';

const router = Router();
const authController = new AuthController();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
    '/register',
    validate(registerSchema),
    (req, res) => authController.register(req, res)
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user, returns JWT + tenant list
 * @access  Public
 */
router.post(
    '/login',
    validate(loginSchema),
    (req, res) => authController.login(req, res)
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public (with valid refresh token)
 */
router.post(
    '/refresh',
    validate(refreshTokenSchema),
    (req, res) => authController.refreshToken(req, res)
);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile with tenant memberships
 * @access  Private
 */
router.get(
    '/profile',
    authMiddleware,
    (req, res) => authController.getProfile(req, res)
);

export default router;
