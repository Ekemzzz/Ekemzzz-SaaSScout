import { env } from '../../config/env.js';
import { checkDbConnection } from '../../db/checkConnection.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// GET /api/v1/health
// Reports app liveness + database reachability.
// 200 when everything is up, 503 (degraded) when the DB is unreachable.
export const getHealth = asyncHandler(async (req, res) => {
  let database = 'unreachable';
  try {
    await checkDbConnection();
    database = 'connected';
  } catch {
    // DB down — report degraded instead of crashing the endpoint.
  }

  const healthy = database === 'connected';

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    data: {
      status: healthy ? 'ok' : 'degraded',
      environment: env.NODE_ENV,
      database,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});