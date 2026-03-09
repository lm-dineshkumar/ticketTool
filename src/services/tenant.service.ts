import { CommonDataSource } from '../config/database';
import { Tenant, TenantStatus } from '../entities/common/Tenant';
import { TenantUser } from '../entities/common/TenantUser';
import { User } from '../entities/common/User';
import { Role } from '../entities/common/Role';
import { env } from '../config/env';
import { SchemaService } from './schema.service';
import {
    CreateTenantInput,
    AddUserToTenantInput,
    UpdateTenantInput,
} from '../validators/tenant.validator';

export class TenantService {
    private tenantRepo = CommonDataSource.getRepository(Tenant);
    private tenantUserRepo = CommonDataSource.getRepository(TenantUser);
    private userRepo = CommonDataSource.getRepository(User);
    private roleRepo = CommonDataSource.getRepository(Role);
    private schemaService = new SchemaService();

    /**
     * Create a new tenant:
     *   1. Register in common.tenants
     *   2. Create the PostgreSQL schema
     *   3. Assign the creator as tenant_admin
     */
    async createTenant(input: CreateTenantInput, creatorUserId: string) {
        // Check uniqueness
        const existing = await this.tenantRepo.findOne({
            where: [{ slug: input.slug }, { schemaName: `${env.TENANT_SCHEMA_PREFIX}${input.slug}` }],
        });

        if (existing) {
            throw { statusCode: 409, message: 'Tenant with this slug already exists' };
        }

        const schemaName = `${env.TENANT_SCHEMA_PREFIX}${input.slug}`;

        // Create tenant record
        const tenant = this.tenantRepo.create({
            name: input.name,
            slug: input.slug,
            schemaName,
            settings: input.settings || null,
        });

        await this.tenantRepo.save(tenant);

        // Create the actual PostgreSQL schema with tables
        try {
            await this.schemaService.createTenantSchema(schemaName);
        } catch (error) {
            // Rollback tenant record if schema creation fails
            await this.tenantRepo.remove(tenant);
            throw { statusCode: 500, message: 'Failed to create tenant schema' };
        }

        // Assign creator as tenant_admin
        const adminRole = await this.roleRepo.findOne({
            where: { name: 'tenant_admin' },
        });

        if (adminRole) {
            const tenantUser = this.tenantUserRepo.create({
                user: { id: creatorUserId } as User,
                tenant: { id: tenant.id } as Tenant,
                role: adminRole,
            });
            await this.tenantUserRepo.save(tenantUser);
        }

        return {
            id: tenant.id,
            name: tenant.name,
            slug: tenant.slug,
            schemaName: tenant.schemaName,
            status: tenant.status,
            createdAt: tenant.createdAt,
        };
    }

    /**
     * List all tenants (admin use)
     */
    async listTenants() {
        const tenants = await this.tenantRepo.find({
            order: { createdAt: 'DESC' },
        });

        return tenants.map((t) => ({
            id: t.id,
            name: t.name,
            slug: t.slug,
            schemaName: t.schemaName,
            status: t.status,
            createdAt: t.createdAt,
        }));
    }

    /**
     * Get a specific tenant
     */
    async getTenant(tenantId: string) {
        const tenant = await this.tenantRepo.findOne({
            where: { id: tenantId },
            relations: ['tenantUsers', 'tenantUsers.user', 'tenantUsers.role'],
        });

        if (!tenant) {
            throw { statusCode: 404, message: 'Tenant not found' };
        }

        return {
            id: tenant.id,
            name: tenant.name,
            slug: tenant.slug,
            schemaName: tenant.schemaName,
            status: tenant.status,
            settings: tenant.settings,
            users: tenant.tenantUsers?.map((tu) => ({
                id: tu.user.id,
                name: tu.user.name,
                email: tu.user.email,
                role: tu.role.name,
                isActive: tu.isActive,
                joinedAt: tu.createdAt,
            })) || [],
            createdAt: tenant.createdAt,
        };
    }

    /**
     * Update tenant details
     */
    async updateTenant(tenantId: string, input: UpdateTenantInput) {
        const tenant = await this.tenantRepo.findOne({ where: { id: tenantId } });

        if (!tenant) {
            throw { statusCode: 404, message: 'Tenant not found' };
        }

        if (input.name) tenant.name = input.name;
        if (input.status) tenant.status = input.status as TenantStatus;
        if (input.settings) tenant.settings = { ...tenant.settings, ...input.settings };

        await this.tenantRepo.save(tenant);

        return {
            id: tenant.id,
            name: tenant.name,
            slug: tenant.slug,
            status: tenant.status,
            settings: tenant.settings,
            updatedAt: tenant.updatedAt,
        };
    }

    /**
     * Add a user to a tenant with a specific role
     */
    async addUserToTenant(tenantId: string, input: AddUserToTenantInput) {
        // Verify user exists
        const user = await this.userRepo.findOne({ where: { id: input.userId } });
        if (!user) {
            throw { statusCode: 404, message: 'User not found' };
        }

        // Verify tenant exists
        const tenant = await this.tenantRepo.findOne({ where: { id: tenantId } });
        if (!tenant) {
            throw { statusCode: 404, message: 'Tenant not found' };
        }

        // Verify role exists
        const role = await this.roleRepo.findOne({ where: { id: input.roleId } });
        if (!role) {
            throw { statusCode: 404, message: 'Role not found' };
        }

        // Check if user is already in this tenant
        const existing = await this.tenantUserRepo.findOne({
            where: {
                user: { id: input.userId },
                tenant: { id: tenantId },
            },
        });

        if (existing) {
            throw { statusCode: 409, message: 'User is already a member of this tenant' };
        }

        // Add user to tenant
        const tenantUser = this.tenantUserRepo.create({
            user,
            tenant,
            role,
        });

        await this.tenantUserRepo.save(tenantUser);

        return {
            id: tenantUser.id,
            userId: user.id,
            userName: user.name,
            userEmail: user.email,
            tenantId: tenant.id,
            tenantName: tenant.name,
            role: role.name,
            createdAt: tenantUser.createdAt,
        };
    }

    /**
     * Remove user from tenant
     */
    async removeUserFromTenant(tenantId: string, userId: string) {
        const tenantUser = await this.tenantUserRepo.findOne({
            where: {
                user: { id: userId },
                tenant: { id: tenantId },
            },
        });

        if (!tenantUser) {
            throw { statusCode: 404, message: 'User is not a member of this tenant' };
        }

        await this.tenantUserRepo.remove(tenantUser);
        return { message: 'User removed from tenant successfully' };
    }

    /**
     * Update user's role in a tenant
     */
    async updateUserRole(tenantId: string, userId: string, roleId: string) {
        const tenantUser = await this.tenantUserRepo.findOne({
            where: {
                user: { id: userId },
                tenant: { id: tenantId },
            },
            relations: ['role'],
        });

        if (!tenantUser) {
            throw { statusCode: 404, message: 'User is not a member of this tenant' };
        }

        const role = await this.roleRepo.findOne({ where: { id: roleId } });
        if (!role) {
            throw { statusCode: 404, message: 'Role not found' };
        }

        tenantUser.role = role;
        await this.tenantUserRepo.save(tenantUser);

        return {
            userId,
            tenantId,
            newRole: role.name,
            updatedAt: tenantUser.updatedAt,
        };
    }
}
