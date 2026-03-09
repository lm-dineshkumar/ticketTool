import { z } from 'zod';

export const createTenantSchema = z.object({
    name: z
        .string()
        .min(2, 'Tenant name must be at least 2 characters')
        .max(255, 'Tenant name must be at most 255 characters'),
    slug: z
        .string()
        .min(2, 'Slug must be at least 2 characters')
        .max(100, 'Slug must be at most 100 characters')
        .regex(/^[a-z0-9_]+$/, 'Slug must contain only lowercase letters, numbers, and underscores'),
    settings: z.record(z.string(), z.any()).optional(),
});

export const addUserToTenantSchema = z.object({
    userId: z.string().uuid('Invalid user ID'),
    roleId: z.string().uuid('Invalid role ID'),
});

export const updateTenantSchema = z.object({
    name: z.string().min(2).max(255).optional(),
    status: z.enum(['active', 'inactive', 'suspended']).optional(),
    settings: z.record(z.string(), z.any()).optional(),
});

export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type AddUserToTenantInput = z.infer<typeof addUserToTenantSchema>;
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;
