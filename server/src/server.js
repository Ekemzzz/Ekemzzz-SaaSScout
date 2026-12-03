import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './db/prisma.js';
import { checkDbConnection } from './db/checkConnection.js';

// Neon scale-to-zero sleeps idle compute after ~5 min, and every new pool
// connection pays a ~2-3s TLS handshake. Ping all pool connections (max 3 in
// db/prisma.js) every 4 min so compute stays awake and every connection
// stays warm while the API runs; stopping the server lets the database sleep.
const WARM_INTERVAL_MS = 4 * 60_000;
// A sleeping Neon wakes in seconds, so retry a failed ping quickly instead of
// leaving the pool cold (and the next user request slow) until the next tick.
const REWARM_INTERVAL_MS = 15_000;
const REWARM_ATTEMPTS = 4;

// The pooler answers "Can't reach database server" while compute is suspended,
// but so does a wrong host or port — so a nap is only assumed for a real Neon
// endpoint, and anything else is reported verbatim as a possible outage.
const dbHost = (() => {
  try {
    return new URL(env.DATABASE_URL).hostname;
  } catch {
    return '';
  }
})();
const isNeonEndpoint = dbHost.endsWith('neon.tech');

let poolWarm = true; // assumed until a ping proves otherwise
let rewarmTimer = null;
let rewarmLeft = 0;

// `fromRetry` distinguishes the periodic tick (which may open a new retry
// streak) from a retry (which must not, or the streak would never end).
const warmPool = (fromRetry = false) =>
  Promise.all(Array.from({ length: 3 }, () => prisma.$queryRaw`SELECT 1`))
    .then(() => {
      if (!poolWarm) console.log('[db] Pool re-warmed — Neon compute awake');
      poolWarm = true;
      rewarmLeft = 0;
      clearTimeout(rewarmTimer);
      rewarmTimer = null;
    })
    .catch((err) => {
      const sleeping = isNeonEndpoint && (err.message ?? '').includes("Can't reach database server");
      // Log when a healthy pool starts failing, then stay quiet for the rest of
      // the streak so a long outage does not spam the console.
      if (poolWarm) {
        console.warn(
          sleeping
            ? `[db] Neon compute asleep — re-warming every ${REWARM_INTERVAL_MS / 1000}s`
            : `[db] Warm-pool ping failed: ${err.message}`
        );
      }
      poolWarm = false;
      if (!fromRetry && rewarmLeft === 0) rewarmLeft = REWARM_ATTEMPTS;
      if (rewarmLeft > 0) {
        rewarmLeft -= 1;
        rewarmTimer = setTimeout(() => {
          rewarmTimer = null;
          warmPool(true);
        }, REWARM_INTERVAL_MS);
      }
    });

// A retry streak already in flight makes the periodic tick redundant.
const keepWarm = setInterval(() => {
  if (!rewarmTimer) warmPool();
}, WARM_INTERVAL_MS);

// The boot probe retries while Neon wakes (same cadence as the test suite's
// global setup) so a cold boot ends in "Connected", not a one-shot failure.
async function probeDb(attempts = 5) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await checkDbConnection();
    } catch (err) {
      if (attempt >= attempts) throw err;
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

const server = app.listen(env.PORT, () => {
  console.log(`[server] API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  console.log(`[server] Health check: http://localhost:${env.PORT}/api/v1/health`);

  // Non-fatal at boot: the API stays up and /health reports the DB status.
  // Warm the pool only once the probe settles, so a sleeping Neon doesn't
  // get four simultaneous failing queries at startup.
  probeDb()
    .then((version) => console.log(`[db] Connected to Neon — ${version}`))
    .catch((err) => {
      console.warn(`[db] Not reachable yet: ${err.message}`);
      // warmPool() below retries quietly from here — the reason is already
      // logged, so the first failed ping should not log it a second time.
      poolWarm = false;
    })
    .finally(() => warmPool());
});

async function shutdown(signal) {
  console.log(`[server] ${signal} received, shutting down gracefully...`);
  clearInterval(keepWarm);
  clearTimeout(rewarmTimer);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
