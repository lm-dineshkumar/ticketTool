import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { CommonDataSource, closeAllTenantDataSources } from './config/database';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.middleware';
import { seedDatabase } from './services/seed.service';

// Routes
import authRoutes from './routes/auth.routes';
import tenantRoutes from './routes/tenant.routes';
import dataRoutes from './routes/data.routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';

const app = express();

// ─── Global Middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: env.NODE_ENV,
    });
});

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/tenant', dataRoutes);

// ─── Swagger Documentation ───────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customSiteTitle: "Multi-Tenant SaaS API Docs",
}));

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(notFoundMiddleware);
app.use(errorMiddleware);

// ─── Bootstrap ───────────────────────────────────────────────────────────────
async function bootstrap() {
    try {
        // ── Ensure the common schema exists BEFORE TypeORM init ──────────
        const { Client } = require('pg');
        const rawClient = new Client({
            host: env.DB_HOST,
            port: env.DB_PORT,
            user: env.DB_USERNAME,
            password: env.DB_PASSWORD,
            database: env.DB_NAME,
        });
        await rawClient.connect();
        await rawClient.query(`CREATE SCHEMA IF NOT EXISTS "public"`);
        await rawClient.query(`CREATE SCHEMA IF NOT EXISTS "${env.COMMON_SCHEMA}"`);
        await rawClient.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp" SCHEMA public`);
        await rawClient.end();
        console.log('✅ Common schema ensured');

        // Initialize common schema database connection (synchronize creates tables)
        await CommonDataSource.initialize();
        console.log('✅ Database connected & common schema tables synchronized');

        // Seed initial data
        await seedDatabase();

        // Start Express server
        app.listen(env.PORT, () => {
            console.log(`\n🚀 Enterprise Ticketing SaaS API running on http://localhost:${env.PORT}`);
            console.log(`📋 Environment: ${env.NODE_ENV}`);
            console.log(`📊 Database: ${env.DB_NAME} @ ${env.DB_HOST}:${env.DB_PORT}`);
            console.log(`📖 Swagger Docs: http://localhost:${env.PORT}/api-docs`);
            console.log(`\n📌 API Modules:`);
            console.log(`   🔐 Auth         /api/auth/*`);
            console.log(`   🏢 Tenants      /api/tenants/*`);
            console.log(`   📊 Dashboard    /api/tenant/:id/dashboard/*`);
            console.log(`   🎫 Tickets      /api/tenant/:id/tickets/*`);
            console.log(`   👤 Contacts     /api/tenant/:id/contacts/*`);
            console.log(`   🏬 Companies    /api/tenant/:id/companies/*`);
            console.log(`   👥 Groups       /api/tenant/:id/groups/*`);
            console.log(`   ⚙️  Settings     /api/tenant/:id/settings/*`);
            console.log(`   🔔 Notifications /api/tenant/:id/notifications/*\n`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// ─── Graceful Shutdown ───────────────────────────────────────────────────────
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    await closeAllTenantDataSources();
    if (CommonDataSource.isInitialized) {
        await CommonDataSource.destroy();
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await closeAllTenantDataSources();
    if (CommonDataSource.isInitialized) {
        await CommonDataSource.destroy();
    }
    process.exit(0);
});

bootstrap();

export default app;
