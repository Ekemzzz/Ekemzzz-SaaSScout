import { asyncHandler } from '../../utils/asyncHandler.js';
import * as reviewsService from './reviews.service.js';

// GET /api/v1/tools/:slug/reviews — public list with the tool's rating summary.
export const listReviews = asyncHandler(async (req, res) => {
  const data = await reviewsService.listReviews(req.params.slug, req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// POST /api/v1/tools/:slug/reviews — authenticated, one per user per tool.
export const createReview = asyncHandler(async (req, res) => {
  const data = await reviewsService.createReview(req.params.slug, req.body, req.user);
  res.status(201).json({ success: true, message: 'Review published', data });
});

// PATCH /api/v1/reviews/:id — owner only.
export const updateReview = asyncHandler(async (req, res) => {
  const data = await reviewsService.updateReview(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data });
});

// DELETE /api/v1/reviews/:id — owner only.
export const deleteReview = asyncHandler(async (req, res) => {
  const data = await reviewsService.deleteReview(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Review deleted', data });
});