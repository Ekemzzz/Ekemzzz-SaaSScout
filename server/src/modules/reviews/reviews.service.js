import { prisma, TX_OPTIONS } from '../../db/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

// Public review card — reviewer name only, never email or role.
const reviewSelect = {
  id: true,
  rating: true,
  title: true,
  comment: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true } },
};

// Reviews only exist on publicly visible tools.
async function assertApprovedTool(slug) {
  const tool = await prisma.tool.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!tool || tool.status !== 'APPROVED') throw new ApiError(404, 'Tool not found');
  return tool;
}

// Recompute the denormalized aggregates from the source rows INSIDE the write
// transaction, so avgRating/reviewCount can never drift from the reviews.
async function syncAggregates(tx, toolId) {
  const agg = await tx.review.aggregate({
    where: { toolId },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const summary = {
    avgRating: agg._avg.rating === null ? 0 : Math.round(agg._avg.rating * 100) / 100,
    reviewCount: agg._count._all,
  };
  await tx.tool.update({ where: { id: toolId }, data: summary });
  return summary;
}

// GET /tools/:slug/reviews — public list, newest first, with the tool summary.
export async function listReviews(slug, { page, limit }) {
  const tool = await assertApprovedTool(slug);
  const where = { toolId: tool.id };

  const [total, reviews, toolRow] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: reviewSelect,
    }),
    prisma.tool.findUnique({ where: { id: tool.id }, select: { avgRating: true, reviewCount: true } }),
  ]);

  return {
    reviews,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary: toolRow,
  };
}

// POST /tools/:slug/reviews — one per user per tool (DB unique → 409).
export async function createReview(slug, data, user) {
  const tool = await assertApprovedTool(slug);
  try {
    return await prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: { ...data, userId: user.id, toolId: tool.id },
        select: reviewSelect,
      });
      const summary = await syncAggregates(tx, tool.id);
      return { review, summary };
    }, TX_OPTIONS);
  } catch (err) {
    if (err.code === 'P2002') throw new ApiError(409, 'You have already reviewed this tool');
    throw err;
  }
}

// PATCH /reviews/:id — owner only; aggregates re-synced even on comment edits.
export async function updateReview(id, data, user) {
  const existing = await prisma.review.findUnique({
    where: { id },
    select: { id: true, userId: true, toolId: true },
  });
  if (!existing) throw new ApiError(404, 'Review not found');
  if (existing.userId !== user.id) throw new ApiError(403, 'You can only edit your own reviews');

  return prisma.$transaction(async (tx) => {
    const review = await tx.review.update({ where: { id }, data, select: reviewSelect });
    const summary = await syncAggregates(tx, existing.toolId);
    return { review, summary };
  }, TX_OPTIONS);
}

// DELETE /reviews/:id — owner only; aggregates re-synced after removal.
export async function deleteReview(id, user) {
  const existing = await prisma.review.findUnique({
    where: { id },
    select: { id: true, userId: true, toolId: true },
  });
  if (!existing) throw new ApiError(404, 'Review not found');
  if (existing.userId !== user.id) throw new ApiError(403, 'You can only delete your own reviews');

  return prisma.$transaction(async (tx) => {
    await tx.review.delete({ where: { id } });
    const summary = await syncAggregates(tx, existing.toolId);
    return { summary };
  }, TX_OPTIONS);
}