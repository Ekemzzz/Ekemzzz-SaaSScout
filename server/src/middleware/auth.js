import { prisma } from '../db/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/tokens.js';

// Verifies the bearer JWT, then loads the fresh user row (role changes and
// deleted accounts take effect immediately, not only when the token expires).
async function userFromHeader(header) {
  const payload = verifyAccessToken(header.slice(7).trim());
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true, role: true, avatarUrl: true, createdAt: true },
  });
  if (!user) throw new ApiError(401, 'User no longer exists');
  return user;
}

// authenticate — requires `Authorization: Bearer <accessToken>`.
// Attaches the sanitized user to req.user.
export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required');
  }
  req.user = await userFromHeader(header);
  next();
});

// optionalAuthenticate — for public endpoints that personalize for logged-in
// viewers (e.g. owners previewing their pending tool). No header → anonymous;
// a present but invalid header is still a 401.
export const optionalAuthenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return next();
  if (!header.startsWith('Bearer ')) throw new ApiError(401, 'Authentication required');
  req.user = await userFromHeader(header);
  next();
});

// requireAdmin — runs AFTER authenticate; 403 for non-admin users.
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new ApiError(403, 'Admin access required'));
  }
  next();
};