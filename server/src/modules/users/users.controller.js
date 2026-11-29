import { asyncHandler } from '../../utils/asyncHandler.js';
import * as usersService from './users.service.js';

// POST /api/v1/tools/:slug/favorite — authenticated bookmark.
export const addFavorite = asyncHandler(async (req, res) => {
  const data = await usersService.addFavorite(req.params.slug, req.user);
  res.status(201).json({ success: true, message: 'Added to favorites', data });
});

// DELETE /api/v1/tools/:slug/favorite — authenticated bookmark removal.
export const removeFavorite = asyncHandler(async (req, res) => {
  const data = await usersService.removeFavorite(req.params.slug, req.user);
  res.status(200).json({ success: true, message: 'Removed from favorites', data });
});

// GET /api/v1/users/me/favorites — the caller's bookmarks, paginated.
export const listFavorites = asyncHandler(async (req, res) => {
  const data = await usersService.listFavorites(req.user, req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// GET /api/v1/users/me/submissions — the caller's submission queue entries.
export const listMySubmissions = asyncHandler(async (req, res) => {
  const data = await usersService.listMySubmissions(req.user, req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// GET /api/v1/users/me/reviews — the caller's own reviews, paginated.
export const listMyReviews = asyncHandler(async (req, res) => {
  const data = await usersService.listMyReviews(req.user, req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// PATCH /api/v1/users/me — name/avatar self-service update.
export const updateProfile = asyncHandler(async (req, res) => {
  const data = await usersService.updateProfile(req.user, req.body);
  res.status(200).json({ success: true, message: 'Profile updated', data });
});