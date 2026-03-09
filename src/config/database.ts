import { DataSource, DataSourceOptions } from 'typeorm';
import { env } from './env';

// Common schema entities
import { User } from '../entities/common/User';
import { Tenant } from '../entities/common/Tenant';
import { Role } from '../entities/common/Role';
import { Permission } from '../entities/common/Permission';
import { TenantUser } from '../entities/common/TenantUser';
import { RolePermission } from '../entities/common/RolePermission';

import { Company } from '../entities/tenant/Company';
import { Contact } from '../entities/tenant/Contact';
import { Group } from '../entities/tenant/Group';
import { Ticket } from '../entities/tenant/Ticket';
import { TicketComment } from '../entities/tenant/TicketComment';
import { TicketActivity } from '../entities/tenant/TicketActivity';
import { CannedResponse } from '../entities/tenant/CannedResponse';
import { SLAPolicy } from '../entities/tenant/SLAPolicy';
import { BusinessHours } from '../entities/tenant/BusinessHours';
import { Automation } from '../entities/tenant/Automation';
import { Notification } from '../entities/tenant/Notification';
import { NotificationSetting } from '../entities/tenant/NotificationSetting';
import { CustomField } from '../entities/tenant/CustomField';

// ─── Common DataSource (used for auth, tenant management, etc.) ──────────────
const commonOptions: DataSourceOptions = {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    schema: env.COMMON_SCHEMA,
    entities: [User, Tenant, Role, Permission, TenantUser, RolePermission],
    synchronize: true, // ⚠️ Set to false in production — use migrations instead
    logging: env.NODE_ENV === 'development',
};

export const CommonDataSource = new DataSource(commonOptions);

// ─── Tenant DataSource Factory ───────────────────────────────────────────────
// Creates a DataSource scoped to a specific tenant's schema
const tenantDataSources = new Map<string, DataSource>();

export async function getTenantDataSource(schemaName: string): Promise<DataSource> {
    if (tenantDataSources.has(schemaName)) {
        const ds = tenantDataSources.get(schemaName)!;
        if (ds.isInitialized) return ds;
    }

    const tenantDS = new DataSource({
        type: 'postgres',
        host: env.DB_HOST,
        port: env.DB_PORT,
        username: env.DB_USERNAME,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        schema: schemaName,
        entities: [
            Company, Contact, Group, Ticket, TicketComment, TicketActivity,
            CannedResponse, SLAPolicy, BusinessHours, Automation,
            Notification, NotificationSetting, CustomField,
        ],
        synchronize: true, // ⚠️ Set to false in production
        logging: env.NODE_ENV === 'development',
    });

    // Ensure tenant schema exists before TypeORM synchronize runs
    await CommonDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);

    await tenantDS.initialize();
    tenantDataSources.set(schemaName, tenantDS);
    return tenantDS;
}

// ─── Close all tenant DataSources (for graceful shutdown) ────────────────────
export async function closeAllTenantDataSources(): Promise<void> {
    for (const [name, ds] of tenantDataSources.entries()) {
        if (ds.isInitialized) {
            await ds.destroy();
        }
        tenantDataSources.delete(name);
    }
}
