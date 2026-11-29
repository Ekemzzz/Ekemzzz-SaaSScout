import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './db/prisma.js';
import { checkDbConnection } from './db/checkConnection.js';

const server = app.listen(env.PORT, () => {
  console.log(`[server] API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  console.log(`[server] Health check: http://localhost:${env.PORT}/api/v1/health`);

  // Non-fatal at boot: the API stays up and /health reports the DB status.
  checkDbConnection()
    .then((version) => console.log(`[db] Connected to Neon — ${version}`))
    .catch((err) => console.warn(`[db] Not reachable yet: ${err.message}`));
});

// Neon scale-to-zero sleeps idle compute after ~5 min, and every new pool
// connection pays a ~2-3s TLS handshake. Ping all pool connections (max 3 in
// db/prisma.js) at boot and every 4 min so compute stays awake and every
// connection stays warm while the API runs; stopping the server lets the
// database sleep again.
const warmPool = () =>
  Promise.all(Array.from({ length: 3 }, () => prisma.$queryRaw`SELECT 1`)).catch(() => {});
warmPool();
const keepWarm = setInterval(warmPool, 4 * 60_000);

async function shutdown(signal) {
  console.log(`[server] ${signal} received, shutting down gracefully...`);
  clearInterval(keepWarm);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));