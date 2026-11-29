import { z } from 'zod';

// zod 4 schemas for the admin surface. Every route using these is
// already behind authenticate + requireAdmin at the router level.

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(20);

// GET /admin/submissions — moderation queue, optional status filter.
export const queueQuerySchema = z.object({
  page,
  limit,
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
});

// GET /admin/users — optional case-insensitive search over email/name.
export const usersQuerySchema = z.object({
  page,
  limit,
  q: z.string().trim().max(100).optional(),
});

// POST /admin/submissions/:id/reject — note is optional feedback for the submitter.
export const rejectSchema = z.object({
  adminNote: z.string().trim().max(1000).optional(),
});

const categoryName = z.string().trim().min(2, 'Name must be at least 2 characters').max(60);
const categoryDescription = z.string().trim().max(500);
const categoryIcon = z.string().trim().max(2048);
const categorySortOrder = z.coerce.number().int().min(0).max(1000);

// POST /admin/categories
export const createCategorySchema = z.object({
  name: categoryName,
  description: categoryDescription.optional(),
  icon: categoryIcon.optional(),
  sortOrder: categorySortOrder.optional(),
});

// PATCH /admin/categories/:id — every field optional, at least one.
export const updateCategorySchema = z
  .object({
    name: categoryName.optional(),
    description: categoryDescription.nullable().optional(),
    icon: categoryIcon.nullable().optional(),
    sortOrder: categorySortOrder.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

// PATCH /admin/users/:id — role is the only self-service-free field admins touch.
export const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
});