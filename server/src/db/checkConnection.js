import { prisma } from './prisma.js';

// Verifies the database is reachable with a trivial query.
// Returns the PostgreSQL version string; throws if the connection fails.
export async function checkDbConnection() {
  const rows = await prisma.$queryRaw`SELECT version() AS version`;
  return rows[0]?.version ?? 'unknown';
}