import { CommonDataSource, getTenantDataSource } from '../config/database';
import { Role } from '../entities/common/Role';
import { Permission } from '../entities/common/Permission';
import { RolePermission } from '../entities/common/RolePermission';
import { User } from '../entities/common/User';
import { Tenant } from '../entities/common/Tenant';
import { TenantUser } from '../entities/common/TenantUser';
import { Group } from '../entities/tenant/Group';
import { Contact } from '../entities/tenant/Contact';
import { hashPassword } from '../utils/password';
import { env } from '../config/env';
import { SchemaService } from './schema.service';

/**
 * Seeds the database with initial roles, permissions, and a super admin user.
 * Safe to run multiple times — skips if data already exists.
 */
export async function seedDatabase(): Promise<void> {
    console.log('🌱 Seeding database...');

    const roleRepo = CommonDataSource.getRepository(Role);
    const permRepo = CommonDataSource.getRepository(Permission);
    const rpRepo = CommonDataSource.getRepository(RolePermission);
    const userRepo = CommonDataSource.getRepository(User);

    // ── 1. Seed Roles ──────────────────────────────────────────────────────
    const roleDefinitions = [
        { name: 'super_admin', description: 'Platform super administrator', isSystemRole: true },
        { name: 'tenant_admin', description: 'Tenant administrator with full access', isSystemRole: true },
        { name: 'tenant_user', description: 'Standard tenant user', isSystemRole: true },
        { name: 'tenant_viewer', description: 'Read-only tenant viewer', isSystemRole: true },
    ];

    const roles: Record<string, Role> = {};

    for (const def of roleDefinitions) {
        let role = await roleRepo.findOne({ where: { name: def.name } });
        if (!role) {
            role = roleRepo.create(def);
            await roleRepo.save(role);
            console.log(`  ✅ Role "${def.name}" created`);
        }
        roles[def.name] = role;
    }

    // ── 2. Seed Permissions ────────────────────────────────────────────────
    const actions = ['create', 'read', 'update', 'delete'];
    const resources = ['tickets', 'contacts', 'companies', 'groups', 'settings'];

    const permissions: Permission[] = [];

    for (const resource of resources) {
        for (const action of actions) {
            let perm = await permRepo.findOne({ where: { action, resource } });
            if (!perm) {
                perm = permRepo.create({
                    action,
                    resource,
                    description: `${action} ${resource}`,
                });
                await permRepo.save(perm);
            }
            permissions.push(perm);
        }
    }

    console.log(`  ✅ ${permissions.length} permissions ensured`);

    // ── 3. Map Permissions to Roles ────────────────────────────────────────
    // tenant_admin gets ALL permissions
    for (const perm of permissions) {
        const exists = await rpRepo.findOne({
            where: { role: { id: roles['tenant_admin'].id }, permission: { id: perm.id } },
        });
        if (!exists) {
            await rpRepo.save(rpRepo.create({ role: roles['tenant_admin'], permission: perm }));
        }
    }
    console.log('  ✅ tenant_admin: all permissions');

    // tenant_user gets create, read, update
    for (const perm of permissions.filter((p) => p.action !== 'delete')) {
        const exists = await rpRepo.findOne({
            where: { role: { id: roles['tenant_user'].id }, permission: { id: perm.id } },
        });
        if (!exists) {
            await rpRepo.save(rpRepo.create({ role: roles['tenant_user'], permission: perm }));
        }
    }
    console.log('  ✅ tenant_user: create, read, update');

    // tenant_viewer gets read only
    for (const perm of permissions.filter((p) => p.action === 'read')) {
        const exists = await rpRepo.findOne({
            where: { role: { id: roles['tenant_viewer'].id }, permission: { id: perm.id } },
        });
        if (!exists) {
            await rpRepo.save(rpRepo.create({ role: roles['tenant_viewer'], permission: perm }));
        }
    }
    console.log('  ✅ tenant_viewer: read only');

    // ── 4. Seed Super Admin User ───────────────────────────────────────────
    const superAdminEmail = 'admin@saas.com';
    let superAdmin = await userRepo.findOne({ where: { email: superAdminEmail } });

    if (!superAdmin) {
        superAdmin = userRepo.create({
            name: 'Super Admin',
            email: superAdminEmail,
            password: await hashPassword('admin123'),
            isSuperAdmin: true,
        });
        await userRepo.save(superAdmin);
        console.log(`  ✅ Super admin created (${superAdminEmail} / admin123)`);
    }
    // ── 5. Seed 3 Tenants (with Users, Groups, Contacts) ───────────────────
    const tenantRepo = CommonDataSource.getRepository(Tenant);
    const tenantUserRepo = CommonDataSource.getRepository(TenantUser);
    const schemaService = new SchemaService();

    const sampleTenants = [
        { name: 'Acme Corp', slug: 'acme' },
        { name: 'Beta Ltd', slug: 'beta' },
        { name: 'Gamma Inc', slug: 'gamma' }
    ];

    for (const tDef of sampleTenants) {
        const schemaName = `${env.TENANT_SCHEMA_PREFIX}${tDef.slug}`;
        let tenant = await tenantRepo.findOne({ where: { slug: tDef.slug } });

        if (!tenant) {
            tenant = tenantRepo.create({ name: tDef.name, slug: tDef.slug, schemaName });
            await tenantRepo.save(tenant);

            try {
                await schemaService.createTenantSchema(schemaName);
                console.log(`  ✅ Tenant "${tDef.name}" created with schema "${schemaName}"`);

                // Create a tenant admin user
                const adminEmail = `admin@${tDef.slug}.com`;
                let tAdmin = await userRepo.findOne({ where: { email: adminEmail } });
                if (!tAdmin) {
                    tAdmin = userRepo.create({
                        name: `${tDef.name} Admin`,
                        email: adminEmail,
                        password: await hashPassword('admin123'),
                        isSuperAdmin: false
                    });
                    await userRepo.save(tAdmin);
                }

                // Create a regular tenant user
                const userEmail = `agent@${tDef.slug}.com`;
                let tUser = await userRepo.findOne({ where: { email: userEmail } });
                if (!tUser) {
                    tUser = userRepo.create({
                        name: `${tDef.name} Agent`,
                        email: userEmail,
                        password: await hashPassword('agent123'),
                        isSuperAdmin: false
                    });
                    await userRepo.save(tUser);
                }

                // Assign roles to tenant users
                await tenantUserRepo.save(tenantUserRepo.create({ user: tAdmin, tenant, role: roles['tenant_admin'] }));
                await tenantUserRepo.save(tenantUserRepo.create({ user: tUser, tenant, role: roles['tenant_user'] }));

                console.log(`     - Users created: ${adminEmail}, ${userEmail}`);

                // Connect to the tenant schema to seed Groups and Contacts
                const tenantDS = await getTenantDataSource(schemaName);
                const groupRepo = tenantDS.getRepository(Group);
                const contactRepo = tenantDS.getRepository(Contact);

                // Seed Groups
                await groupRepo.save([
                    groupRepo.create({ name: 'IT Support', description: 'Technical issues' }),
                    groupRepo.create({ name: 'Sales', description: 'Sales inquiries' }),
                    groupRepo.create({ name: 'Billing', description: 'Invoices and payments' })
                ]);

                // Seed Contacts
                await contactRepo.save([
                    contactRepo.create({ name: 'Jane Doe', email: `jane.doe@example.com`, phone: '555-0101' }),
                    contactRepo.create({ name: 'John Smith', email: `john.smith@example.com`, phone: '555-0102' }),
                    contactRepo.create({ name: 'Alice Johnson', email: `alice.j@example.com`, phone: '555-0103' })
                ]);

                console.log(`     - Seeded 3 Groups and 3 Contacts in ${schemaName}`);

            } catch (err) {
                console.error(`  ❌ Failed to seed tenant ${tDef.name}:`, err);
            }
        }
    }

    console.log('🌱 Seeding complete!\n');
}
