import { asyncHandler } from '../../utils/asyncHandler.js';
import * as authService from './auth.service.js';

// POST /api/v1/auth/register
export const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  res.status(201).json({ success: true, data });
});

// POST /api/v1/auth/login
export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  res.status(200).json({ success: true, data });
});

// POST /api/v1/auth/refresh — rotates the refresh token.
export const refresh = asyncHandler(async (req, res) => {
  const data = await authService.refresh(req.body);
  res.status(200).json({ success: true, data });
});

// POST /api/v1/auth/logout — revokes the presented refresh token.
export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.body);
  res.status(200).json({ success: true, message: 'Logged out' });
});

// GET /api/v1/auth/me — req.user is set by the authenticate middleware.
export const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});

// POST /api/v1/auth/forgot-password — always the same answer, whether or
// not the email is registered (no account probing).
export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body);
  res.status(200).json({ success: true, message: 'If that email is registered, a reset link is on its way.' });
});

// POST /api/v1/auth/reset-password — consumes the emailed token.
export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.status(200).json({ success: true, message: 'Password updated — you can log in now.' });
});