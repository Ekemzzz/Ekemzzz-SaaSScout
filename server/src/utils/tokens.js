import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

// Access tokens: short-lived JWTs carrying { sub, role, type: 'access' }.
// Refresh tokens: long-lived JWTs carrying { sub, jti, type: 'refresh' };
// only their SHA-256 hash is persisted (RefreshToken table) so a database
// leak cannot be replayed against the API.

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });

export const signRefreshToken = (user, tokenId) =>
  jwt.sign({ sub: user.id, jti: tokenId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });

// Expiry of a freshly signed token, for the RefreshToken.expiresAt column.
export const getTokenExpiry = (token) => new Date(jwt.decode(token).exp * 1000);

export const verifyAccessToken = (token) => {
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (err) {
    throw new ApiError(
      401,
      err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token',
    );
  }
  if (payload.type !== 'access') throw new ApiError(401, 'Invalid access token');
  return payload;
};

export const verifyRefreshToken = (token) => {
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new ApiError(
      401,
      err.name === 'TokenExpiredError' ? 'Refresh token expired' : 'Invalid refresh token',
    );
  }
  if (payload.type !== 'refresh' || !payload.jti) {
    throw new ApiError(401, 'Invalid refresh token');
  }
  return payload;
};