// Standalone connection check: `npm run db:check`
// Exits 0 when Neon is reachable, 1 otherwise.
import { checkDbConnection } from '../src/db/checkConnection.js';
import { prisma } from '../src/db/prisma.js';

try {
  const version = await checkDbConnection();
  console.log(`[db] Connection OK — ${version}`);
  process.exitCode = 0;
} catch (err) {
  console.error('[db] Connection FAILED:', err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}