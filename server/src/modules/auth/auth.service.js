import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { prisma, TX_OPTIONS } from '../../db/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendMail } from '../../utils/mailer.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  getTokenExpiry,
} from '../../utils/tokens.js';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // reset links live for 1 hour

// Never leak passwordHash out of the service layer.
const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt,
});

// Signs a new access/refresh pair and persists the refresh hash.
// `tx` allows joining an outer transaction (used by rotation).
async function issueTokenPair(user, tx = prisma) {
  const refreshId = crypto.randomUUID();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, refreshId);
  await tx.refreshToken.create({
    data: {
      id: refreshId,
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: getTokenExpiry(refreshToken),
    },
  });
  return { accessToken, refreshToken, refreshId };
}

export async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, 'Email already registered');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let user;
  try {
    user = await prisma.user.create({ data: { name, email, passwordHash } });
  } catch (err) {
    // Unique-constraint race: two concurrent registers with the same email.
    if (err.code === 'P2002') throw new ApiError(409, 'Email already registered');
    throw err;
  }

  const { accessToken, refreshToken } = await issueTokenPair(user);
  return { user: publicUser(user), accessToken, refreshToken };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  // Same message for unknown email and wrong password — no account probing.
  if (!user) throw new ApiError(401, 'Invalid email or password');
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  const { accessToken, refreshToken } = await issueTokenPair(user);
  return { user: publicUser(user), accessToken, refreshToken };
}

// Refresh rotation: the presented token is revoked and replaced atomically.
// Replaying an already-rotated (revoked) token is treated as theft and
// revokes EVERY active session of that user.
export async function refresh({ refreshToken }) {
  const payload = verifyRefreshToken(refreshToken);

  const row = await prisma.refreshToken.findUnique({
    where: { id: payload.jti },
    include: { user: true },
  });
  if (!row || row.tokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, 'Invalid refresh token');
  }
  if (row.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { userId: row.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new ApiError(401, 'Refresh token reuse detected — all sessions revoked, please log in again');
  }
  if (row.expiresAt <= new Date()) {
    throw new ApiError(401, 'Refresh token expired');
  }

  const pair = await prisma.$transaction(async (tx) => {
    const issued = await issueTokenPair(row.user, tx);
    await tx.refreshToken.update({
      where: { id: row.id },
      data: { revokedAt: new Date(), replacedById: issued.refreshId },
    });
    return issued;
  }, TX_OPTIONS);

  return { accessToken: pair.accessToken, refreshToken: pair.refreshToken };
}

// Idempotent: revokes the presented token if it is still active.
// Invalid/expired tokens are silently accepted — logout always succeeds.
export async function logout({ refreshToken }) {
  try {
    const payload = verifyRefreshToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { id: payload.jti, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // Nothing to revoke.
  }
}

// Step 1 of password reset: email a single-use link. The response is the
// same whether or not the email exists — no account probing. Only the
// SHA-256 hash of the token is stored; requesting a new link consumes any
// previous unused ones so just the latest email works.
export async function requestPasswordReset({ email }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    await tx.passwordResetToken.create({
      data: {
        tokenHash: hashToken(rawToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    });
  }, TX_OPTIONS);

  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${rawToken}`;
  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your SaaS Scout password',
      text: `Hi ${user.name},\n\nWe received a request to reset your password. Open the link below within 1 hour to choose a new one:\n\n${resetUrl}\n\nIf you didn't request this, you can ignore this email — your password won't change.`,
    });
  } catch (err) {
    // A failing SMTP server must not turn into a 500 that reveals the
    // account exists. Log for the operator; the caller sees the same 200.
    console.error('[mail] Failed to send password-reset email:', err.message);
  }
}

// Step 2 of password reset: consume the token and set the new password.
// Every existing session is revoked so a thief holding the old password
// (or a stolen refresh token) is logged out everywhere.
export async function resetPassword({ token, password }) {
  const row = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });
  if (!row || row.usedAt || row.expiresAt <= new Date()) {
    throw new ApiError(400, 'Reset link is invalid or has expired — request a new one');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  await prisma.$transaction(async (tx) => {
    // Conditional consume guards against two concurrent uses of one link.
    const consumed = await tx.passwordResetToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (consumed.count === 0) {
      throw new ApiError(400, 'Reset link is invalid or has expired — request a new one');
    }
    await tx.user.update({ where: { id: row.userId }, data: { passwordHash } });
    await tx.refreshToken.updateMany({
      where: { userId: row.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }, TX_OPTIONS);
}