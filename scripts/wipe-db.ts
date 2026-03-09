import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'multi_tenant_saas',
    });
    await client.connect();

    const res = await client.query(`SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast') AND schema_name NOT LIKE 'pg_temp_%' AND schema_name NOT LIKE 'pg_toast_temp_%';`);

    for (const row of res.rows) {
        console.log(`Dropping schema ${row.schema_name} CASCADE`);
        await client.query(`DROP SCHEMA IF EXISTS "${row.schema_name}" CASCADE`);
    }

    await client.end();
    console.log('Finished dropping schemas.');
}

run().catch(console.error);
