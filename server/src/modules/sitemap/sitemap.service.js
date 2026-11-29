import { prisma } from '../../db/prisma.js';
import { env } from '../../config/env.js';

// Backend sitemap for the client-rendered SPA: crawlers get the
// full public URL list even though the React app serves empty HTML.
const escapeXml = (value) =>
  value.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

export async function buildSitemap() {
  const [tools, categories] = await Promise.all([
    prisma.tool.findMany({
      where: { status: 'APPROVED' },
      select: { slug: true, updatedAt: true },
      orderBy: { slug: 'asc' },
    }),
    prisma.category.findMany({ select: { slug: true }, orderBy: { slug: 'asc' } }),
  ]);

  const base = env.CLIENT_URL.replace(/\/+$/, '');
  const entries = [
    { loc: `${base}/`, priority: '1.0' },
    { loc: `${base}/tools`, priority: '0.9' },
    { loc: `${base}/categories`, priority: '0.8' },
    ...categories.map((c) => ({ loc: `${base}/categories/${c.slug}`, priority: '0.7' })),
    // Only APPROVED tools are public; pending/rejected must not leak here.
    ...tools.map((t) => ({ loc: `${base}/tools/${t.slug}`, lastmod: t.updatedAt, priority: '0.6' })),
  ];

  const urls = entries
    .map((e) => {
      const lastmod = e.lastmod ? `    <lastmod>${e.lastmod.toISOString().slice(0, 10)}</lastmod>\n` : '';
      return `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n${lastmod}    <priority>${e.priority}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}