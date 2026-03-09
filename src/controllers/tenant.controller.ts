import { Request, Response } from 'express';
import { TenantService } from '../services/tenant.service';
import { ApiResponse } from '../utils/response';

const tenantService = new TenantService();

/** Helper to safely extract a single string param from Express 5's ParamsDictionary */
function getParam(req: Request, name: string): string {
    const val = req.params[name];
    return Array.isArray(val) ? val[0] : val;
}

export class TenantController {
    async createTenant(req: Request, res: Response): Promise<void> {
        try {
            const result = await tenantService.createTenant(req.body, req.user!.id);
            ApiResponse.created(res, result, 'Tenant created successfully');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            console.error('Create tenant error:', error);
            ApiResponse.error(res, 'Failed to create tenant');
        }
    }

    async listTenants(_req: Request, res: Response): Promise<void> {
        try {
            const result = await tenantService.listTenants();
            ApiResponse.success(res, result);
        } catch (error: any) {
            console.error('List tenants error:', error);
            ApiResponse.error(res, 'Failed to list tenants');
        }
    }

    async getTenant(req: Request, res: Response): Promise<void> {
        try {
            const result = await tenantService.getTenant(getParam(req, 'id'));
            ApiResponse.success(res, result);
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Failed to get tenant');
        }
    }

    async updateTenant(req: Request, res: Response): Promise<void> {
        try {
            const result = await tenantService.updateTenant(getParam(req, 'id'), req.body);
            ApiResponse.success(res, result, 'Tenant updated');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Failed to update tenant');
        }
    }

    async addUser(req: Request, res: Response): Promise<void> {
        try {
            const result = await tenantService.addUserToTenant(getParam(req, 'id'), req.body);
            ApiResponse.created(res, result, 'User added to tenant');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Failed to add user to tenant');
        }
    }

    async removeUser(req: Request, res: Response): Promise<void> {
        try {
            const result = await tenantService.removeUserFromTenant(
                getParam(req, 'id'),
                getParam(req, 'userId')
            );
            ApiResponse.success(res, result);
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Failed to remove user from tenant');
        }
    }

    async updateUserRole(req: Request, res: Response): Promise<void> {
        try {
            const { roleId } = req.body;
            const result = await tenantService.updateUserRole(
                getParam(req, 'id'),
                getParam(req, 'userId'),
                roleId
            );
            ApiResponse.success(res, result, 'User role updated');
        } catch (error: any) {
            if (error.statusCode) {
                ApiResponse.error(res, error.message, error.statusCode);
                return;
            }
            ApiResponse.error(res, 'Failed to update user role');
        }
    }
}
