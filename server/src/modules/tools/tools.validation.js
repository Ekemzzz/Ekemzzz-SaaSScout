import { z } from 'zod';

// zod 4 schemas for the catalog endpoints. Categories/tags are referenced by
// slug (the public-facing key); tool ids are only used for owner mutations.

const slug = z.string().trim().min(1).max(100);
const url = z.string().trim().pipe(z.url({ protocol: /^https?$/ }));

const name = z.string().trim().min(2, 'Name must be at least 2 characters').max(80);
const tagline = z.string().trim().min(5, 'Tagline must be at least 5 characters').max(160);
const description = z.string().trim().min(10, 'Description must be at least 10 characters').max(5000);
const pricingModel = z.enum(['FREE', 'FREEMIUM', 'PAID']);
// Ceiling of the Decimal(10, 2) column.
const startingPrice = z.number().min(0).max(99999999.99);
const tagList = z.array(z.string().trim().min(1).max(60)).max(10, 'A tool can have at most 10 tags');
// Cloudinary screenshot URLs returned by POST /uploads.
const screenshotList = z.array(url).max(5, 'A tool can have at most 5 screenshots');

// GET /tools — pagination, filters, sorting, full-text/trigram search.
// `tag` accepts a comma-separated list; every listed tag must match (AND).
const tagFilter = z
  .string()
  .trim()
  .min(1)
  .transform((v) => [...new Set(v.split(',').map((s) => s.trim()).filter(Boolean))])
  .pipe(z.array(slug).min(1).max(5, 'At most 5 tag filters'));

export const toolListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  q: z.string().trim().min(1).max(100).optional(),
  category: slug.optional(),
  tag: tagFilter.optional(),
  pricing: pricingModel.optional(),
  freeTrial: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  // Defaults to relevance when q is present, newest otherwise (service-side).
  sort: z.enum(['newest', 'oldest', 'rating', 'popular', 'name', 'relevance']).optional(),
});

// GET /tools/trending — most engaged tools (views + outbound clicks).
export const trendingQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// GET /tools/:slug/alternatives — similar tools by shared category/tags.
export const alternativesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(6),
});

// GET /tools/compare?slugs=a,b,c — 2 to 4 tools side by side.
export const compareQuerySchema = z.object({
  slugs: z
    .string()
    .trim()
    .min(1)
    .transform((v) => [...new Set(v.split(',').map((s) => s.trim()).filter(Boolean))])
    .pipe(z.array(slug).min(2, 'Compare needs at least 2 slugs').max(4, 'Compare supports at most 4 tools')),
});

// POST /tools — authenticated submission; new tools always start as PENDING.
export const createToolSchema = z.object({
  name,
  tagline,
  description,
  websiteUrl: url,
  categorySlug: slug,
  logoUrl: url.optional(),
  pricingModel: pricingModel.default('FREEMIUM'),
  startingPrice: startingPrice.optional(),
  freeTrial: z.boolean().default(false),
  tags: tagList.default([]),
  screenshots: screenshotList.default([]),
});

// PATCH /tools/:id — owner/admin edit; every field optional, at least one.
export const updateToolSchema = z
  .object({
    name: name.optional(),
    tagline: tagline.optional(),
    description: description.optional(),
    websiteUrl: url.optional(),
    categorySlug: slug.optional(),
    logoUrl: url.nullable().optional(),
    pricingModel: pricingModel.optional(),
    startingPrice: startingPrice.nullable().optional(),
    freeTrial: z.boolean().optional(),
    tags: tagList.optional(),
    screenshots: screenshotList.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');
