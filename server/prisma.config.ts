// Prisma 7 CLI configuration — replaces the deprecated package.json#prisma
// block and the url/directUrl fields in schema.prisma.
// Loaded by the Prisma CLI (via jiti); .env is NOT auto-loaded in v7.
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js',
  },
  datasource: {
    // CLI operations (migrate, db push, studio) use the DIRECT Neon URL to
    // bypass PgBouncer. Runtime queries use the pooled DATABASE_URL through
    // the pg driver adapter in src/db/prisma.js.
    url: env('DIRECT_URL'),
  },
});
