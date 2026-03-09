import { Request, Response, NextFunction } from 'express';
import { CommonDataSource, getTenantDataSource } from '../config/database';
import { Tenant, TenantStatus } from '../entities/common/Tenant';
import { TenantUser } from '../entities/common/TenantUser';
import { ApiResponse } from '../utils/response';

/**
 * Tenant Resolution Middleware
 * 
 * Resolves the tenant from:
 *   1. Route parameter `:tenantId`
 *   2. Header `x-tenant-id`
 * 
 * Then:
 *   - Validates the tenant exists and is active
 *   - Verifies the user has access to this tenant
 *   - Initializes the tenant-scoped DataSource
 *   - Attaches `req.tenant`, `req.tenantDataSource`, and `req.tenantRole`
 */
export async function tenantMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        // ── 1. Resolve tenant ID ─────────────────────────────────────────────
        const rawTenantId = req.params.tenantId || req.headers['x-tenant-id'];
        const tenantId: string = Array.isArray(rawTenantId) ? rawTenantId[0] : rawTenantId as string;

        if (!tenantId) {
            ApiResponse.badRequest(res, 'Tenant ID is required. Provide via route param or x-tenant-id header.');
            return;
        }

        // ── 2. Fetch tenant from common schema ───────────────────────────────
        const tenantRepo = CommonDataSource.getRepository(Tenant);
        const tenant = await tenantRepo.findOne({ where: { id: tenantId } });

        if (!tenant) {
            ApiResponse.notFound(res, 'Tenant not found');
            return;
        }

        if (tenant.status !== TenantStatus.ACTIVE) {
            ApiResponse.forbidden(res, `Tenant is ${tenant.status}. Access denied.`);
            return;
        }

        // ── 3. Verify user has access to this tenant ─────────────────────────
        if (!req.user) {
            ApiResponse.unauthorized(res, 'Authentication required');
            return;
        }

        // Super admins have access to all tenants
        const userRepo = CommonDataSource.getRepository('User');
        const fullUser = await userRepo.findOne({ where: { id: req.user.id } });

        if (!fullUser) {
            ApiResponse.unauthorized(res, 'User not found');
            return;
        }

        let tenantRole = 'super_admin';

        if (!(fullUser as any).isSuperAdmin) {
            // Check tenant_users mapping
            const tenantUserRepo = CommonDataSource.getRepository(TenantUser);
            const tenantUser = await tenantUserRepo.findOne({
                where: {
                    user: { id: req.user.id },
                    tenant: { id: tenantId },
                    isActive: true,
                },
                relations: ['role'],
            });

            if (!tenantUser) {
                ApiResponse.forbidden(res, 'You do not have access to this tenant');
                return;
            }

            tenantRole = tenantUser.role.name;
        }

        // ── 4. Initialize tenant DataSource ──────────────────────────────────
        const tenantDataSource = await getTenantDataSource(tenant.schemaName);

        // ── 5. Attach to request ─────────────────────────────────────────────
        req.tenant = {
            id: tenant.id,
            name: tenant.name,
            slug: tenant.slug,
            schemaName: tenant.schemaName,
        };
        req.tenantDataSource = tenantDataSource;
        req.tenantRole = tenantRole;

        next();
    } catch (error) {
        console.error('Tenant middleware error:', error);
        ApiResponse.error(res, 'Failed to resolve tenant');
    }
}
