import crypto from 'node:crypto';
import { prisma } from '../db/prisma.js';

// slugify — "Notion AI & Docs!" → "notion-ai-docs". Accents are stripped,
// anything non-alphanumeric collapses to a single hyphen.
export function slugify(text) {
  const slug = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
  return slug || 'tool';
}

// uniqueToolSlug — first free slug among base, base-2, base-3, …
// `excludeId` keeps a tool's own slug when regenerating after a rename.
// Callers must still handle P2002: two concurrent submits can pick the same
// candidate between this check and the insert.
export async function uniqueToolSlug(base, { excludeId, tx = prisma } = {}) {
  for (let n = 1; n <= 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const existing = await tx.tool.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
  }
  // Pathological case (50 near-identical names): random suffix.
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}
