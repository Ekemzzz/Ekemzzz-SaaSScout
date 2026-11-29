import { z } from 'zod';

// zod 4 schemas for reviews. One review per user per tool is
// enforced by the DB unique constraint; the service maps P2002 to 409.

const rating = z.number().int().min(1).max(5);
const title = z.string().trim().min(3, 'Title must be at least 3 characters').max(120);
const comment = z.string().trim().min(10, 'Comment must be at least 10 characters').max(2000);

// POST /tools/:slug/reviews — authenticated, one per user per tool.
export const createReviewSchema = z.object({
  rating,
  title: title.optional(),
  comment,
});

// PATCH /reviews/:id — owner only; every field optional, at least one.
export const updateReviewSchema = z
  .object({
    rating: rating.optional(),
    title: title.nullable().optional(),
    comment: comment.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

// GET /tools/:slug/reviews — public, newest first.
export const reviewListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});