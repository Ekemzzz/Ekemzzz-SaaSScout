import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { favoriteLimiter, profileLimiter } from '../../middleware/rateLimit.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { favoritesQuerySchema, submissionsQuerySchema, myReviewsQuerySchema, updateProfileSchema } from './users.validation.js';
import * as controller from './users.controller.js';

// Tool-scoped bookmark writes — mounted at /api/v1/tools alongside the other
// tool sub-resource routers. Two segments, so no overlap with /:slug or /:id.
const toolFavoritesRouter = Router();
// Limiter sits after authenticate so anonymous probes don't burn the bucket.
toolFavoritesRouter.post('/:slug/favorite', authenticate, favoriteLimiter, controller.addFavorite);
toolFavoritesRouter.delete('/:slug/favorite', authenticate, favoriteLimiter, controller.removeFavorite);

// The "my" surface — every route is scoped to req.user, never a path id.
const usersRouter = Router();
usersRouter.get('/me/favorites', authenticate, validateQuery(favoritesQuerySchema), controller.listFavorites);
usersRouter.get('/me/submissions', authenticate, validateQuery(submissionsQuerySchema), controller.listMySubmissions);
usersRouter.get('/me/reviews', authenticate, validateQuery(myReviewsQuerySchema), controller.listMyReviews);
usersRouter.patch('/me', authenticate, profileLimiter, validateBody(updateProfileSchema), controller.updateProfile);

export { toolFavoritesRouter, usersRouter };