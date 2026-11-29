import { prisma } from '../../db/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

// Categories carry their approved-tool counts (filtered relation count) so
// the SPA can render category cards without a second request per category.
const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  icon: true,
  imageUrl: true,
  sortOrder: true,
  _count: { select: { tools: { where: { status: 'APPROVED' } } } },
};

const withToolCount = ({ _count, ...category }) => ({ ...category, toolCount: _count.tools });

export async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: categorySelect,
  });
  return categories.map(withToolCount);
}

export async function getCategoryBySlug(slug) {
  const category = await prisma.category.findUnique({ where: { slug }, select: categorySelect });
  if (!category) throw new ApiError(404, 'Category not found');
  return withToolCount(category);
}
