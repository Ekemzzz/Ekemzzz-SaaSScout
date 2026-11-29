import { Router } from 'express';
import { sitemap } from './sitemap.controller.js';

const router = Router();

// Mounted at the app root (not /api/v1) — crawlers expect /sitemap.xml.
router.get('/sitemap.xml', sitemap);

export { router as sitemapRouter };