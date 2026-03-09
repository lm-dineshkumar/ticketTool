import { DataSource } from 'typeorm';

// Augment Express Request to include our custom properties
declare global {
    namespace Express {
        interface Request {
            /** Authenticated user info from JWT */
            user?: {
                id: string;
                email: string;
                role?: string;
            };
            /** Current tenant context */
            tenant?: {
                id: string;
                name: string;
                slug: string;
                schemaName: string;
            };
            /** TypeORM DataSource scoped to the current tenant's schema */
            tenantDataSource?: DataSource;
            /** The user's role within the current tenant */
            tenantRole?: string;
        }
    }
}

export { };
