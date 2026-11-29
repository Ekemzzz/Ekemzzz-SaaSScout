import { prisma } from '../../db/prisma.js';

// Flat alphabetical tag list with approved-tool counts, for filter chips.
// Sorted in JS rather than SQL: Neon's C collation is byte-order, which puts
// acronyms before lowercase continuations ("CRM" < "Collaboration"). The list
// is small, so a linguistic sort here is cheap and reads naturally.
export async function listTags() {
  const tags = await prisma.tag.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { tools: { where: { status: 'APPROVED' } } } },
    },
  });
  return tags
    .map(({ _count, ...tag }) => ({ ...tag, toolCount: _count.tools }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
