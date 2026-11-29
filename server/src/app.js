import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { healthRouter } from './modules/health/health.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { tagsRouter } from './modules/tags/tags.routes.js';
import { toolsRouter } from './modules/tools/tools.routes.js';
import { toolReviewsRouter, reviewsRouter } from './modules/reviews/reviews.routes.js';
import { toolFavoritesRouter, usersRouter } from './modules/users/users.routes.js';
import { uploadsRouter } from './modules/uploads/uploads.routes.js';
import { sitemapRouter } from './modules/sitemap/sitemap.routes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Behind a reverse proxy in production (Render/Railway) — needed later
// for correct client IPs in rate limiting.
app.set('trust proxy', 1);

// Global middleware
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
// No urlencoded parser: the SPA sends JSON only, uploads go through multer.
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes — feature modules (reviews, ...) get mounted here.
app.use('/api/v1/health', healthRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/categories', categoriesRouter);
app.use('/api/v1/tags', tagsRouter);
app.use('/api/v1/tools', toolsRouter);
app.use('/api/v1/tools', toolReviewsRouter);
app.use('/api/v1/tools', toolFavoritesRouter);
app.use('/api/v1/reviews', reviewsRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/uploads', uploadsRouter);
// Crawler-facing XML lives at the root, outside the JSON API prefix.
app.use('/', sitemapRouter);

// 404 + central error handling (must stay last, in this order)
app.use(notFound);
app.use(errorHandler);

export default app;