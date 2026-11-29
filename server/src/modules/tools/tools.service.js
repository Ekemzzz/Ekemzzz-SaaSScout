import { prisma, TX_OPTIONS } from '../../db/prisma.js';
import { Prisma } from '../../generated/prisma/client.ts';
import { ApiError } from '../../utils/ApiError.js';
import { slugify, uniqueToolSlug } from '../../utils/slug.js';

// List cards stay light — the full description only ships on the detail endpoint.
const toolListSelect = {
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
  viewCount: true,
  clickCount: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
  tags: { select: { id: true, name: true, slug: true }, orderBy: { name: 'asc' } },
};

const toolDetailSelect = {
  ...toolListSelect,
  description: true,
  websiteUrl: true,
  screenshots: true,
  status: true,
  approvedAt: true,
  updatedAt: true,
  submittedById: true,
  submittedBy: { select: { id: true, name: true } },
};

// Deterministic tiebreakers keep pagination stable across requests.
const SORT_ORDERS = {
  newest: [{ createdAt: 'desc' }, { id: 'asc' }],
  oldest: [{ createdAt: 'asc' }, { id: 'asc' }],
  rating: [{ avgRating: 'desc' }, { reviewCount: 'desc' }, { id: 'asc' }],
  popular: [{ viewCount: 'desc' }, { id: 'asc' }],
  name: [{ name: 'asc' }, { id: 'asc' }],
};

// SQL equivalents for the search path. `rank` is the computed
// relevance column selected by the search query.
const SQL_SORTS = {
  relevance: Prisma.sql`rank DESC, t."avgRating" DESC, t."id" ASC`,
  newest: Prisma.sql`t."createdAt" DESC, t."id" ASC`,
  oldest: Prisma.sql`t."createdAt" ASC, t."id" ASC`,
  rating: Prisma.sql`t."avgRating" DESC, t."reviewCount" DESC, t."id" ASC`,
  popular: Prisma.sql`t."viewCount" DESC, t."id" ASC`,
  name: Prisma.sql`t."name" ASC, t."id" ASC`,
};

// Must stay byte-identical to the expression behind Tool_search_fts_idx,
// otherwise Postgres cannot use the GIN index.
const FTS_VECTOR = Prisma.sql`to_tsvector('english', coalesce(t."name",'') || ' ' || coalesce(t."tagline",'') || ' ' || coalesce(t."description",''))`;

// ILIKE wildcards typed by the user are matched literally.
const escapeLike = (value) => value.replace(/[%_\\]/g, (ch) => `\\${ch}`);

// Shared WHERE fragments for the search path — mirrors the Prisma filters.
function filterConditions({ categoryId, tagSlugs, pricing, freeTrial, minRating }) {
  const conds = [Prisma.sql`t."status" = 'APPROVED'`];
  if (categoryId) conds.push(Prisma.sql`t."categoryId" = ${categoryId}`);
  for (const slug of tagSlugs ?? []) {
    conds.push(
      Prisma.sql`EXISTS (SELECT 1 FROM "_TagToTool" tt JOIN "Tag" g ON g."id" = tt."A" WHERE tt."B" = t."id" AND g."slug" = ${slug})`,
    );
  }
  if (pricing) conds.push(Prisma.sql`t."pricingModel" = ${pricing}::"PricingModel"`);
  if (freeTrial !== undefined) conds.push(Prisma.sql`t."freeTrial" = ${freeTrial}`);
  if (minRating !== undefined) conds.push(Prisma.sql`t."avgRating" >= ${minRating}`);
  return conds;
}

// Raw SQL returns ids in result order; Prisma hydrates the public card shape.
async function hydrateByIds(ids) {
  if (!ids.length) return [];
  const tools = await prisma.tool.findMany({ where: { id: { in: ids } }, select: toolListSelect });
  const byId = new Map(tools.map((t) => [t.id, t]));
  return ids.map((id) => byId.get(id)).filter(Boolean);
}

// Public browse — APPROVED tools only, filters ANDed together.
// With q: Postgres full-text + trigram search ranks matches in SQL (ids and
// total in one pass), then cards are hydrated through Prisma. Without q:
// plain Prisma query, unchanged from the original catalog query.
export async function listTools({ page, limit, category, tag, pricing, freeTrial, minRating, sort, q }) {
  const effectiveSort = sort ?? (q ? 'relevance' : 'newest');
  if (effectiveSort === 'relevance' && !q) {
    throw new ApiError(400, 'sort=relevance requires a search query (q)');
  }
  const pagination = (total) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });

  if (q) {
    let categoryId;
    if (category) {
      const cat = await prisma.category.findUnique({ where: { slug: category }, select: { id: true } });
      // Unknown filter slugs behave like the catalog list: empty result, not an error.
      if (!cat) return { tools: [], pagination: pagination(0) };
      categoryId = cat.id;
    }
    const rows = await prisma.$queryRaw`
      SELECT t."id", COUNT(*) OVER() AS total,
             ts_rank(${FTS_VECTOR}, plainto_tsquery('english', ${q})) + similarity(t."name", ${q}) AS rank
      FROM "Tool" t
      WHERE ${Prisma.join(filterConditions({ categoryId, tagSlugs: tag, pricing, freeTrial, minRating }), ' AND ')}
        AND (${FTS_VECTOR} @@ plainto_tsquery('english', ${q})
          OR t."name" ILIKE ${`%${escapeLike(q)}%`}
          OR similarity(t."name", ${q}) >= 0.3)
      ORDER BY ${SQL_SORTS[effectiveSort]}
      LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
    const total = rows.length ? Number(rows[0].total) : 0;
    return { tools: await hydrateByIds(rows.map((r) => r.id)), pagination: pagination(total) };
  }

  const where = {
    status: 'APPROVED',
    ...(category && { category: { slug: category } }),
    ...(tag?.length && { AND: tag.map((slug) => ({ tags: { some: { slug } } })) }),
    ...(pricing && { pricingModel: pricing }),
    ...(freeTrial !== undefined && { freeTrial }),
    ...(minRating !== undefined && { avgRating: { gte: minRating } }),
  };

  const [total, tools] = await Promise.all([
    prisma.tool.count({ where }),
    prisma.tool.findMany({
      where,
      orderBy: SORT_ORDERS[effectiveSort],
      skip: (page - 1) * limit,
      take: limit,
      select: toolListSelect,
    }),
  ]);

  return { tools, pagination: pagination(total) };
}

// GET /tools/trending — engagement = detail views + outbound website clicks.
export async function trendingTools({ limit }) {
  const rows = await prisma.$queryRaw`
    SELECT t."id" FROM "Tool" t
    WHERE t."status" = 'APPROVED'
    ORDER BY (t."viewCount" + t."clickCount") DESC, t."avgRating" DESC, t."id" ASC
    LIMIT ${limit}`;
  return { tools: await hydrateByIds(rows.map((r) => r.id)) };
}

// POST /tools/:slug/click — public outbound-click counter (rate-limited).
export async function recordClick(slug) {
  const tool = await prisma.tool.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!tool || tool.status !== 'APPROVED') throw new ApiError(404, 'Tool not found');
  return prisma.tool.update({
    where: { id: tool.id },
    data: { clickCount: { increment: 1 } },
    select: { slug: true, clickCount: true },
  });
}

// GET /tools/:slug/alternatives — similarity score: same category +2,
// each shared tag +1. APPROVED tools only, self excluded.
export async function getAlternatives(slug, { limit }) {
  const target = await prisma.tool.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, status: true, categoryId: true, tags: { select: { id: true } } },
  });
  if (!target || target.status !== 'APPROVED') throw new ApiError(404, 'Tool not found');

  const tagIds = target.tags.map((t) => t.id);
  const candidates = await prisma.tool.findMany({
    where: {
      status: 'APPROVED',
      id: { not: target.id },
      OR: [
        { categoryId: target.categoryId },
        ...(tagIds.length ? [{ tags: { some: { id: { in: tagIds } } } }] : []),
      ],
    },
    select: { ...toolListSelect, categoryId: true },
  });

  const tagIdSet = new Set(tagIds);
  const alternatives = candidates
    .map(({ categoryId, ...card }) => {
      const sharedTagCount = card.tags.filter((t) => tagIdSet.has(t.id)).length;
      const sameCategory = categoryId === target.categoryId;
      return { ...card, sameCategory, sharedTagCount, score: (sameCategory ? 2 : 0) + sharedTagCount };
    })
    .filter((t) => t.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.avgRating - a.avgRating || b.reviewCount - a.reviewCount || (a.id < b.id ? -1 : 1),
    )
    .slice(0, limit);

  return { tool: { name: target.name, slug: target.slug }, alternatives };
}

// GET /tools/compare?slugs=a,b,c — side-by-side cards in requested order.
const compareSelect = { ...toolListSelect, description: true, websiteUrl: true };

export async function compareTools(slugs) {
  const tools = await prisma.tool.findMany({
    where: { slug: { in: slugs }, status: 'APPROVED' },
    select: compareSelect,
  });
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const missing = slugs.filter((s) => !bySlug.has(s));
  if (missing.length) throw new ApiError(404, `Tool(s) not found: ${missing.join(', ')}`);
  return { tools: slugs.map((s) => bySlug.get(s)) };
}

// Public detail: APPROVED only. Owners and admins can also preview
// pending/rejected tools (viewer comes from optionalAuthenticate).
export async function getToolBySlug(slug, viewer) {
  const tool = await prisma.tool.findUnique({ where: { slug }, select: toolDetailSelect });
  if (!tool) throw new ApiError(404, 'Tool not found');

  const canViewNonPublic = viewer && (viewer.role === 'ADMIN' || viewer.id === tool.submittedById);
  if (tool.status !== 'APPROVED' && !canViewNonPublic) throw new ApiError(404, 'Tool not found');

  // View counter feeds the trending sort; owner previews don't count.
  if (tool.status === 'APPROVED') {
    await prisma.tool.update({ where: { id: tool.id }, data: { viewCount: { increment: 1 } } });
    tool.viewCount += 1;
  }
  return tool;
}

// Resolves category/tag slugs to rows; unknown slugs are a 400, not a silent drop.
async function resolveTaxonomy(categorySlug, tagSlugs) {
  let category;
  if (categorySlug !== undefined) {
    category = await prisma.category.findUnique({ where: { slug: categorySlug } });
    if (!category) throw new ApiError(400, `Unknown category slug: ${categorySlug}`);
  }
  let tags;
  if (tagSlugs !== undefined) {
    const uniqueSlugs = [...new Set(tagSlugs)];
    tags = await prisma.tag.findMany({ where: { slug: { in: uniqueSlugs } } });
    if (tags.length !== uniqueSlugs.length) {
      const found = new Set(tags.map((t) => t.slug));
      const unknown = uniqueSlugs.filter((s) => !found.has(s));
      throw new ApiError(400, `Unknown tag slug(s): ${unknown.join(', ')}`);
    }
  }
  return { category, tags };
}

// Submission creates the Tool in PENDING plus its moderation-queue row in one
// transaction; admin approval flips both. Slug collisions (concurrent submits
// of the same name) surface as P2002 and retry with the next suffix.
export async function createTool(data, user) {
  const { category, tags } = await resolveTaxonomy(data.categorySlug, data.tags);
  const base = slugify(data.name);

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = await uniqueToolSlug(base);
    try {
      return await prisma.$transaction(async (tx) => {
        const tool = await tx.tool.create({
          data: {
            name: data.name,
            slug,
            tagline: data.tagline,
            description: data.description,
            websiteUrl: data.websiteUrl,
            logoUrl: data.logoUrl,
            pricingModel: data.pricingModel,
            startingPrice: data.startingPrice,
            freeTrial: data.freeTrial,
            screenshots: data.screenshots,
            status: 'PENDING',
            submittedById: user.id,
            categoryId: category.id,
            tags: { connect: tags.map((t) => ({ id: t.id })) },
          },
          select: toolDetailSelect,
        });
        await tx.submission.create({
          data: {
            toolName: tool.name,
            websiteUrl: tool.websiteUrl,
            tagline: tool.tagline,
            description: tool.description,
            categoryId: category.id,
            userId: user.id,
            createdToolId: tool.id,
          },
        });
        return tool;
      }, TX_OPTIONS);
    } catch (err) {
      if (err.code === 'P2002' && attempt < 4) continue;
      throw err;
    }
  }
}

// Owner or admin. Owner edits of approved/rejected tools go back to PENDING
// for re-moderation; admin edits leave the moderation state untouched.
export async function updateTool(id, data, user) {
  const tool = await prisma.tool.findUnique({
    where: { id },
    select: { id: true, name: true, status: true, submittedById: true },
  });
  if (!tool) throw new ApiError(404, 'Tool not found');
  if (tool.submittedById !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'You can only edit your own tools');
  }

  const { category, tags } = await resolveTaxonomy(data.categorySlug, data.tags);

  const updates = {};
  for (const key of ['name', 'tagline', 'description', 'websiteUrl', 'logoUrl', 'pricingModel', 'startingPrice', 'freeTrial', 'screenshots']) {
    if (data[key] !== undefined) updates[key] = data[key];
  }
  if (category) updates.categoryId = category.id;
  if (tags) updates.tags = { set: tags.map((t) => ({ id: t.id })) };
  // Renaming regenerates the slug; the old one is freed for reuse.
  if (data.name !== undefined && data.name !== tool.name) {
    updates.slug = await uniqueToolSlug(slugify(data.name), { excludeId: tool.id });
  }
  const backToPending = user.role !== 'ADMIN' && tool.status !== 'PENDING';
  if (backToPending) {
    updates.status = 'PENDING';
    updates.approvedAt = null;
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const updated = await tx.tool.update({ where: { id }, data: updates, select: toolDetailSelect });
        // Keep the moderation-queue snapshot in sync with the tool.
        const submissionData = {
          toolName: updated.name,
          websiteUrl: updated.websiteUrl,
          tagline: updated.tagline,
          description: updated.description,
          categoryId: updated.category.id,
        };
        if (backToPending) {
          Object.assign(submissionData, { status: 'PENDING', adminNote: null, reviewedById: null, reviewedAt: null });
        }
        await tx.submission.updateMany({ where: { createdToolId: id }, data: submissionData });
        return updated;
      }, TX_OPTIONS);
    } catch (err) {
      if (err.code === 'P2002' && updates.slug && attempt < 4) {
        updates.slug = await uniqueToolSlug(slugify(data.name), { excludeId: tool.id });
        continue;
      }
      throw err;
    }
  }
}

// Owner or admin. Removes the tool and its queue entry; reviews/favorites
// cascade via the schema, tag/alternative links are implicit m2m rows.
export async function deleteTool(id, user) {
  const tool = await prisma.tool.findUnique({ where: { id }, select: { id: true, submittedById: true } });
  if (!tool) throw new ApiError(404, 'Tool not found');
  if (tool.submittedById !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'You can only delete your own tools');
  }
  await prisma.$transaction([
    prisma.submission.deleteMany({ where: { createdToolId: id } }),
    prisma.tool.delete({ where: { id } }),
  ], TX_OPTIONS);
}
