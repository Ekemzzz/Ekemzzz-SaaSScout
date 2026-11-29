import { prisma, TX_OPTIONS } from '../../db/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { slugify } from '../../utils/slug.js';

// Admin & moderation: submission queue, approve/reject, category
// CRUD, user management, dashboard stats. All routes are admin-guarded.

const submissionSelect = {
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
  user: { select: { id: true, name: true, email: true } },
  category: { select: { id: true, name: true, slug: true } },
  createdTool: { select: { id: true, name: true, slug: true, status: true } },
  reviewedBy: { select: { id: true, name: true } },
};

const pagination = (page, limit, total) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });

// GET /admin/submissions — the moderation queue, newest first.
export async function listSubmissions({ page, limit, status }) {
  const where = { ...(status && { status }) };
  const [total, submissions] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: submissionSelect,
    }),
  ]);
  return { submissions, pagination: pagination(page, limit, total) };
}

// GET /admin/submissions/:id — full queue entry for the review screen.
export async function getSubmission(id) {
  const submission = await prisma.submission.findUnique({ where: { id }, select: submissionSelect });
  if (!submission) throw new ApiError(404, 'Submission not found');
  return { submission };
}

// POST /admin/submissions/:id/approve|reject — flips the queue row AND its
// linked Tool in one transaction, so the public catalog and the queue can
// never disagree. Only PENDING entries can be reviewed (409 otherwise).
export async function reviewSubmission(id, action, admin, adminNote) {
  const existing = await prisma.submission.findUnique({
    where: { id },
    select: { id: true, status: true, createdToolId: true },
  });
  if (!existing) throw new ApiError(404, 'Submission not found');
  if (existing.status !== 'PENDING') throw new ApiError(409, 'Submission already reviewed');
  if (action === 'approve' && !existing.createdToolId) {
    throw new ApiError(409, 'Submission has no linked tool to approve');
  }

  const approve = action === 'approve';
  const now = new Date();
  const [submission, tool] = await prisma.$transaction(async (tx) => {
    const submission = await tx.submission.update({
      where: { id },
      data: {
        status: approve ? 'APPROVED' : 'REJECTED',
        adminNote: approve ? null : (adminNote ?? null),
        reviewedById: admin.id,
        reviewedAt: now,
      },
      select: submissionSelect,
    });
    let tool = null;
    if (existing.createdToolId) {
      tool = await tx.tool.update({
        where: { id: existing.createdToolId },
        data: { status: approve ? 'APPROVED' : 'REJECTED', approvedAt: approve ? now : null },
        select: { id: true, name: true, slug: true, status: true, approvedAt: true },
      });
    }
    return [submission, tool];
  }, TX_OPTIONS);
  return { submission, tool };
}

// Admin category cards count ALL tools (any status), unlike the public list.
const categoryAdminSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  icon: true,
  sortOrder: true,
  createdAt: true,
  _count: { select: { tools: true } },
};

const withToolCount = ({ _count, ...category }) => ({ ...category, toolCount: _count.tools });

// First free category slug among base, base-2, … (mirrors uniqueToolSlug).
async function uniqueCategorySlug(base, excludeId) {
  for (let n = 1; n <= 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const existing = await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
  }
  throw new ApiError(409, 'Could not generate a unique category slug');
}

// GET /admin/categories
export async function listCategoriesAdmin() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: categoryAdminSelect,
  });
  return { categories: categories.map(withToolCount) };
}

// POST /admin/categories — duplicate names are 409; slug collisions retry.
export async function createCategory(data) {
  const dupName = await prisma.category.findUnique({ where: { name: data.name }, select: { id: true } });
  if (dupName) throw new ApiError(409, 'Category name already exists');
  const base = slugify(data.name);
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = await uniqueCategorySlug(base);
    try {
      const category = await prisma.category.create({
        data: { name: data.name, slug, description: data.description, icon: data.icon, sortOrder: data.sortOrder ?? 0 },
        select: categoryAdminSelect,
      });
      return { category: withToolCount(category) };
    } catch (err) {
      if (err.code === 'P2002' && attempt < 4) continue;
      if (err.code === 'P2002') throw new ApiError(409, 'Category name already exists');
      throw err;
    }
  }
}

// PATCH /admin/categories/:id — renaming regenerates the slug; tools keep
// their categoryId, so nothing else needs re-pointing.
export async function updateCategory(id, data) {
  const category = await prisma.category.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!category) throw new ApiError(404, 'Category not found');

  const updates = {};
  for (const key of ['description', 'icon', 'sortOrder']) {
    if (data[key] !== undefined) updates[key] = data[key];
  }
  if (data.name !== undefined && data.name !== category.name) {
    const dupName = await prisma.category.findUnique({ where: { name: data.name }, select: { id: true } });
    if (dupName) throw new ApiError(409, 'Category name already exists');
    updates.name = data.name;
    updates.slug = await uniqueCategorySlug(slugify(data.name), id);
  }
  const updated = await prisma.category.update({ where: { id }, data: updates, select: categoryAdminSelect });
  return { category: withToolCount(updated) };
}

// DELETE /admin/categories/:id — refused while tools or submissions reference it.
export async function deleteCategory(id) {
  const category = await prisma.category.findUnique({ where: { id }, select: { id: true } });
  if (!category) throw new ApiError(404, 'Category not found');
  const [tools, submissions] = await Promise.all([
    prisma.tool.count({ where: { categoryId: id } }),
    prisma.submission.count({ where: { categoryId: id } }),
  ]);
  if (tools + submissions > 0) {
    throw new ApiError(409, `Category is still used by ${tools} tool(s) and ${submissions} submission(s)`);
  }
  await prisma.category.delete({ where: { id } });
  return { id };
}

// GET /admin/users — public shape plus activity counts, never passwordHash.
export async function listUsers({ page, limit, q }) {
  const where = q
    ? { OR: [{ email: { contains: q, mode: 'insensitive' } }, { name: { contains: q, mode: 'insensitive' } }] }
    : {};
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        _count: { select: { reviews: true, favorites: true, submissions: true } },
      },
    }),
  ]);
  return { users, pagination: pagination(page, limit, total) };
}

// PATCH /admin/users/:id — role only. Self-demotion is refused so an admin
// cannot lock themselves out of the moderation surface mid-session.
export async function updateUserRole(id, role, admin) {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) throw new ApiError(404, 'User not found');
  if (id === admin.id) throw new ApiError(400, 'You cannot change your own role');
  const updated = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true, createdAt: true },
  });
  return { user: updated };
}

// GET /admin/stats — one Promise.all of counts for the dashboard cards.
export async function dashboardStats() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [
    users,
    admins,
    newUsers,
    tools,
    approved,
    pending,
    rejected,
    subPending,
    subApproved,
    subRejected,
    reviews,
    favorites,
    categories,
    tags,
    topTools,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.tool.count(),
    prisma.tool.count({ where: { status: 'APPROVED' } }),
    prisma.tool.count({ where: { status: 'PENDING' } }),
    prisma.tool.count({ where: { status: 'REJECTED' } }),
    prisma.submission.count({ where: { status: 'PENDING' } }),
    prisma.submission.count({ where: { status: 'APPROVED' } }),
    prisma.submission.count({ where: { status: 'REJECTED' } }),
    prisma.review.count(),
    prisma.favorite.count(),
    prisma.category.count(),
    prisma.tag.count(),
    prisma.tool.findMany({
      where: { status: 'APPROVED' },
      orderBy: [{ viewCount: 'desc' }, { id: 'asc' }],
      take: 5,
      select: { name: true, slug: true, viewCount: true, clickCount: true, avgRating: true, reviewCount: true },
    }),
  ]);
  return {
    users: { total: users, admins, newLast7Days: newUsers },
    tools: { total: tools, approved, pending, rejected },
    submissions: { pending: subPending, approved: subApproved, rejected: subRejected },
    reviews,
    favorites,
    categories,
    tags,
    topTools,
  };
}