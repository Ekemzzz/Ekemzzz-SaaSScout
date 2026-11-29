import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

// Rate limiters for the API surface. In-memory store is fine for a single
// instance; swap in a shared store when horizontally scaling. Errors go
// through the central handler so 429s use the same JSON envelope.
const handler = (req, res, next, options) =>
  next(new ApiError(options.statusCode, options.message));

// Shared factory: per-IP, 15-minute window, standard RateLimit headers.
// NODE_ENV=test skips limiting so the automated suite runs unthrottled;
// development and production keep the real quotas.
const makeLimiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message,
    handler,
    skip: () => env.NODE_ENV === 'test',
  });

// Credential endpoints (register/login): 10 attempts per 15 min per IP.
export const authLimiter = makeLimiter(10, 'Too many auth attempts — please try again in 15 minutes');

// Token endpoints (refresh/logout): 30 requests per 15 min per IP.
export const tokenLimiter = makeLimiter(30, 'Too many token requests — please try again later');

// Password reset (forgot/reset): 10 per 15 min per IP — headroom for a
// full test-suite run plus manual retries within one window.
export const resetLimiter = makeLimiter(10, 'Too many password-reset attempts — please try again in 15 minutes');

// Tool submissions: 10 per 15 min per IP — spam guard for the moderation queue.
export const submitLimiter = makeLimiter(10, 'Too many tool submissions — please try again later');

// Outbound click events: 60 per 15 min per IP — keeps trending counters honest.
export const clickLimiter = makeLimiter(60, 'Too many click events — please try again later');

// Review writes: 20 per 15 min per IP — spam guard for ratings.
export const reviewLimiter = makeLimiter(20, 'Too many review writes — please try again later');

// Favorite add/remove: 30 per 15 min per IP — bookmark spam guard.
export const favoriteLimiter = makeLimiter(30, 'Too many favorite changes — please try again later');

// Profile updates: 15 per 15 min per IP.
export const profileLimiter = makeLimiter(15, 'Too many profile updates — please try again later');

// Media uploads: 20 per 15 min per IP — storage-abuse guard.
export const uploadLimiter = makeLimiter(20, 'Too many uploads — please try again later');