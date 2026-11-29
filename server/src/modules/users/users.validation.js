import { z } from 'zod';

// zod 4 schemas for the user surface: favorites, my submissions,
// profile update. Everything is scoped to the authenticated caller.

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(12);

// GET /users/me/favorites — newest bookmark first.
export const favoritesQuerySchema = z.object({ page, limit });

// GET /users/me/submissions — optional moderation-status filter.
export const submissionsQuerySchema = z.object({
  page,
  limit,
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
});

// GET /users/me/reviews — the caller's own reviews, newest first.
export const myReviewsQuerySchema = z.object({ page, limit });

// PATCH /users/me — every field optional, at least one; null clears avatar.
// Email/password/role are deliberately not self-service fields here.
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80).optional(),
    avatarUrl: z.url().max(2048).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');