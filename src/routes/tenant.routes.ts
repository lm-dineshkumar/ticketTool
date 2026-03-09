import { Router } from 'express';
import { TenantController } from '../controllers/tenant.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireSuperAdmin, requireTenantAdmin } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
    createTenantSchema,
    addUserToTenantSchema,
    updateTenantSchema,
} from '../validators/tenant.validator';

const router = Router();
const tenantController = new TenantController();

// All tenant management routes require authentication
router.use(authMiddleware);

/**
 * @route   POST /api/tenants
 * @desc    Create a new tenant (creates schema + tables)
 * @access  Private (any authenticated user can create a tenant)
 */
router.post(
    '/',
    validate(createTenantSchema),
    (req, res) => tenantController.createTenant(req, res)
);

/**
 * @route   GET /api/tenants
 * @desc    List all tenants
 * @access  Private (super admin only)
 */
router.get(
    '/',
    requireSuperAdmin,
    (req, res) => tenantController.listTenants(req, res)
);

/**
 * @route   GET /api/tenants/:id
 * @desc    Get tenant details with user list
 * @access  Private (super admin only)
 */
router.get(
    '/:id',
    requireSuperAdmin,
    (req, res) => tenantController.getTenant(req, res)
);

/**
 * @route   PATCH /api/tenants/:id
 * @desc    Update tenant (name, status, settings)
 * @access  Private (super admin only)
 */
router.patch(
    '/:id',
    requireSuperAdmin,
    validate(updateTenantSchema),
    (req, res) => tenantController.updateTenant(req, res)
);

/**
 * @route   POST /api/tenants/:id/users
 * @desc    Add a user to the tenant with a role
 * @access  Private (super admin only)
 */
router.post(
    '/:id/users',
    requireSuperAdmin,
    validate(addUserToTenantSchema),
    (req, res) => tenantController.addUser(req, res)
);

/**
 * @route   DELETE /api/tenants/:id/users/:userId
 * @desc    Remove a user from the tenant
 * @access  Private (super admin only)
 */
router.delete(
    '/:id/users/:userId',
    requireSuperAdmin,
    (req, res) => tenantController.removeUser(req, res)
);

/**
 * @route   PATCH /api/tenants/:id/users/:userId/role
 * @desc    Update a user's role within the tenant
 * @access  Private (super admin only)
 */
router.patch(
    '/:id/users/:userId/role',
    requireSuperAdmin,
    (req, res) => tenantController.updateUserRole(req, res)
);

export default router;
