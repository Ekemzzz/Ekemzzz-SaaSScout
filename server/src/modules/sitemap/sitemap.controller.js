import { asyncHandler } from '../../utils/asyncHandler.js';
import { buildSitemap } from './sitemap.service.js';

// GET /sitemap.xml — public, XML (not the JSON envelope), cacheable 1h.
export const sitemap = asyncHandler(async (req, res) => {
  const xml = await buildSitemap();
  res.set('Content-Type', 'application/xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600');
  res.status(200).send(xml);
});