import { Request, Response, NextFunction } from 'express';
import { CommonDataSource } from '../config/database';
import { RolePermission } from '../entities/common/RolePermission';
import { Role } from '../entities/common/Role';
import { ApiResponse } from '../utils/response';

/**
 * Permission Check Middleware Factory
 * 
 * Returns middleware that verifies the user's tenant role has the required
 * permission (action + resource combination).
 * 
 * Usage:
 *   router.get('/products', requirePermission('read', 'products'), handler)
 *   router.post('/orders', requirePermission('create', 'orders'), handler)
 */
export function requirePermission(action: string, resource: string) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Super admins bypass all permission checks
            if (req.tenantRole === 'super_admin') {
                next();
                return;
            }

            if (!req.tenantRole) {
                ApiResponse.forbidden(res, 'No role assigned');
                return;
            }

            // Find the role
            const roleRepo = CommonDataSource.getRepository(Role);
            const role = await roleRepo.findOne({ where: { name: req.tenantRole } });

            if (!role) {
                ApiResponse.forbidden(res, 'Role not found');
                return;
            }

            // Check if role has the required permission
            const rpRepo = CommonDataSource.getRepository(RolePermission);
            const rolePermission = await rpRepo.findOne({
                where: {
                    role: { id: role.id },
                    permission: { action, resource },
                },
                relations: ['permission'],
            });

            if (!rolePermission) {
                ApiResponse.forbidden(
                    res,
                    `Insufficient permissions. Required: ${action}:${resource}`
                );
                return;
            }

            next();
        } catch (error) {
            console.error('Permission check error:', error);
            ApiResponse.error(res, 'Permission check failed');
        }
    };
}

/**
 * Require Super Admin role
 */
export function requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
        ApiResponse.unauthorized(res);
        return;
    }

    // We check isSuperAdmin in the user record
    const userRepo = CommonDataSource.getRepository('User');
    userRepo
        .findOne({ where: { id: req.user.id } })
        .then((user: any) => {
            if (!user || !user.isSuperAdmin) {
                ApiResponse.forbidden(res, 'Super admin access required');
                return;
            }
            next();
        })
        .catch(() => {
            ApiResponse.error(res, 'Authorization check failed');
        });
}

/**
 * Require Tenant Admin or higher
 */
export function requireTenantAdmin(req: Request, res: Response, next: NextFunction): void {
    const adminRoles = ['super_admin', 'tenant_admin'];

    if (!req.tenantRole || !adminRoles.includes(req.tenantRole)) {
        ApiResponse.forbidden(res, 'Tenant admin access required');
        return;
    }

    next();
}
