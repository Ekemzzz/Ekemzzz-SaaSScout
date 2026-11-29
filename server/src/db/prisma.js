import { PrismaClient } from '../generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '../config/env.js';

// Single shared Prisma client for the whole app (one connection pool).
// Prisma 7 is Rust-free: queries go through the pg driver adapter on the
// pooled Neon URL. Importing env.js first guarantees .env is loaded.
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  // pg has no connect timeout by default; bound it so an unreachable DB
  // fails fast instead of hanging (Prisma 6 used a 5s connect timeout).
  connectionTimeoutMillis: 15000,
  // Every fresh TLS handshake to Neon costs ~2-3s — the "sometimes slow"
  // first load after an idle gap. Keep a small pool whose connections are
  // never idle-closed client-side; TCP keepalive detects dead sockets.
  max: 3,
  idleTimeoutMillis: 0,
  keepAlive: true,
});

export const prisma = new PrismaClient({
  adapter,
  log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

// Interactive transactions default to a 5s timeout, which Neon latency
// spikes can exceed (observed 6.2s on a cold pooled connection). Give every
// multi-statement transaction headroom; maxWait bounds pool acquisition.
export const TX_OPTIONS = { maxWait: 5000, timeout: 15000 };