import { prisma } from '../../db/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

// User features: favorites (bookmarks), my submissions, profile.
// The Favorite/Submission models and User.avatarUrl already existed from
// the original catalog migration, so this module adds none.

// Bookmark cards mirror the public browse card minus engagement counters.
const favoriteToolSelect = {
  id: true,
  name: true,
  slug: true,
  tagline: true,
  logoUrl: true,
  pricingModel: true,
  startingPrice: true,
  freeTrial: true,
  avgRating: true,
  reviewCount: true,
  category: { select: { id: true, name: true, slug: true } },
};

// Same public shape authenticate attaches and /auth/me returns.
const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  avatarUrl: true,
  createdAt: true,
};

const pagination = (page, limit, total) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });

// POST /tools/:slug/favorite — bookmarks only exist on approved tools;
// the DB unique constraint surfaces duplicates as 409 (same as reviews).
export async function addFavorite(slug, user) {
  const tool = await prisma.tool.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!tool || tool.status !== 'APPROVED') throw new ApiError(404, 'Tool not found');
  try {
    const favorite = await prisma.favorite.create({
      data: { userId: user.id, toolId: tool.id },
      select: { id: true, createdAt: true, tool: { select: favoriteToolSelect } },
    });
    return { favorited: true, favorite };
  } catch (err) {
    if (err.code === 'P2002') throw new ApiError(409, 'You have already favorited this tool');
    throw err;
  }
}

// DELETE /tools/:slug/favorite — no status filter here: a bookmark on a tool
// that went back to PENDING must still be removable. Missing bookmark = 404.
export async function removeFavorite(slug, user) {
  const tool = await prisma.tool.findUnique({ where: { slug }, select: { id: true } });
  if (!tool) throw new ApiError(404, 'Tool not found');
  const favorite = await prisma.favorite.findUnique({
    where: { userId_toolId: { userId: user.id, toolId: tool.id } },
    select: { id: true },
  });
  if (!favorite) throw new ApiError(404, 'Favorite not found');
  await prisma.favorite.delete({ where: { id: favorite.id } });
  return { favorited: false };
}

// GET /users/me/favorites — newest first with id tiebreaker; tools that left
// the public catalog (pending/rejected) drop out of the list.
export async function listFavorites(user, { page, limit }) {
  const where = { userId: user.id, tool: { status: 'APPROVED' } };
  const [total, favorites] = await Promise.all([
    prisma.favorite.count({ where }),
    prisma.favorite.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: { id: true, createdAt: true, tool: { select: favoriteToolSelect } },
    }),
  ]);
  return { favorites, pagination: pagination(page, limit, total) };
}

// GET /users/me/submissions — the caller's own moderation-queue entries,
// including admin feedback. Never exposes other users' submissions.
export async function listMySubmissions(user, { page, limit, status }) {
  const where = { userId: user.id, ...(status && { status }) };
  const [total, submissions] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        toolName: true,
        websiteUrl: true,
        tagline: true,
        description: true,
        status: true,
        adminNote: true,
        reviewedAt: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { id: true, name: true, slug: true } },
        createdTool: { select: { id: true, name: true, slug: true, status: true } },
      },
    }),
  ]);
  return { submissions, pagination: pagination(page, limit, total) };
}

// PATCH /users/me — validated body carries only name/avatarUrl keys.
export async function updateProfile(user, data) {
  const updated = await prisma.user.update({ where: { id: user.id }, data, select: publicUserSelect });
  return { user: updated };
}

// GET /users/me/reviews — the caller's own reviews across all tools, with
// enough tool identity to link back to each listing. Same ordering and
// pagination contract as the other "my" lists.
export async function listMyReviews(user, { page, limit }) {
  const where = { userId: user.id };
  const [total, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        rating: true,
        title: true,
        comment: true,
        createdAt: true,
        updatedAt: true,
        tool: { select: { id: true, name: true, slug: true, logoUrl: true, status: true } },
      },
    }),
  ]);
  return { reviews, pagination: pagination(page, limit, total) };
}