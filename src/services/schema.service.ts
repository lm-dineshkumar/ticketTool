import { CommonDataSource } from '../config/database';
import { env } from '../config/env';

/**
 * Schema Service
 * Handles dynamic PostgreSQL schema creation for new tenants
 * and runs migrations/synchronization within each schema.
 */
export class SchemaService {
    /**
     * Creates a new PostgreSQL schema and initializes tenant tables within it.
     * Uses raw SQL for schema creation, then TypeORM synchronize for table creation.
     */
    async createTenantSchema(schemaName: string): Promise<void> {
        const queryRunner = CommonDataSource.createQueryRunner();

        try {
            await queryRunner.connect();

            // Validate schema name to prevent SQL injection
            if (!/^[a-z0-9_]+$/.test(schemaName)) {
                throw new Error('Invalid schema name. Use only lowercase letters, numbers, and underscores.');
            }

            // Create the schema
            await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);

            console.log(`✅ Schema "${schemaName}" created successfully`);

            // Create tables in the new schema using TypeORM synchronize
            // We do this by importing tenant entities and creating tables via raw DDL
            await this.createTenantTables(queryRunner, schemaName);

            console.log(`✅ Tables created in schema "${schemaName}"`);
        } catch (error) {
            console.error(`❌ Failed to create schema "${schemaName}":`, error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Creates the tenant-specific tables within the given schema.
     * Uses raw SQL to ensure exact schema targeting.
     */
    private async createTenantTables(queryRunner: any, schema: string): Promise<void> {
        // Create enum types
        await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "${schema}".order_status AS ENUM ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

        // Create Customer table
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schema}"."customer" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" varchar(255) NOT NULL,
        "email" varchar(255),
        "phone" varchar(20),
        "address" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_${schema}_customer" PRIMARY KEY ("id")
      )
    `);

        // Create Product table
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schema}"."product" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" varchar(255) NOT NULL,
        "description" text,
        "sku" varchar(50),
        "price" decimal(10,2) NOT NULL,
        "quantity" integer NOT NULL DEFAULT 0,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_${schema}_product" PRIMARY KEY ("id")
      )
    `);

        // Create Order table
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schema}"."order" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "orderNumber" varchar(50) NOT NULL,
        "customerId" uuid,
        "productId" uuid,
        "quantity" integer NOT NULL DEFAULT 1,
        "totalAmount" decimal(10,2) NOT NULL,
        "status" "${schema}".order_status NOT NULL DEFAULT 'pending',
        "notes" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_${schema}_order" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_${schema}_order_number" UNIQUE ("orderNumber"),
        CONSTRAINT "FK_${schema}_order_customer" FOREIGN KEY ("customerId") REFERENCES "${schema}"."customer"("id"),
        CONSTRAINT "FK_${schema}_order_product" FOREIGN KEY ("productId") REFERENCES "${schema}"."product"("id")
      )
    `);
    }

    /**
     * Drops a tenant's schema and all its data.
     * ⚠️ DESTRUCTIVE — use with extreme caution.
     */
    async dropTenantSchema(schemaName: string): Promise<void> {
        const queryRunner = CommonDataSource.createQueryRunner();

        try {
            await queryRunner.connect();

            if (!/^[a-z0-9_]+$/.test(schemaName)) {
                throw new Error('Invalid schema name');
            }

            // Prevent dropping the common schema
            if (schemaName === env.COMMON_SCHEMA) {
                throw new Error('Cannot drop the common schema');
            }

            await queryRunner.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
            console.log(`🗑️ Schema "${schemaName}" dropped`);
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * Lists all tenant schemas in the database.
     */
    async listTenantSchemas(): Promise<string[]> {
        const queryRunner = CommonDataSource.createQueryRunner();

        try {
            await queryRunner.connect();
            const result = await queryRunner.query(
                `SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE $1`,
                [`${env.TENANT_SCHEMA_PREFIX}%`]
            );
            return result.map((row: any) => row.schema_name);
        } finally {
            await queryRunner.release();
        }
    }
}
