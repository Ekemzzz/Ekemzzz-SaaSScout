import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { reviewLimiter } from '../../middleware/rateLimit.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { createReviewSchema, updateReviewSchema, reviewListQuerySchema } from './reviews.validation.js';
import * as controller from './reviews.controller.js';

// Mounted at /api/v1/tools — review list/create live under the tool slug.
// No path overlap with toolsRouter: '/:slug/reviews' has two segments.
const toolReviewsRouter = Router();
toolReviewsRouter.get('/:slug/reviews', validateQuery(reviewListQuerySchema), controller.listReviews);
// Limiter sits after authenticate so anonymous probes don't burn the bucket.
toolReviewsRouter.post('/:slug/reviews', authenticate, reviewLimiter, validateBody(createReviewSchema), controller.createReview);

// Mounted at /api/v1/reviews — owner mutations by review id.
const reviewsRouter = Router();
reviewsRouter.patch('/:id', authenticate, reviewLimiter, validateBody(updateReviewSchema), controller.updateReview);
reviewsRouter.delete('/:id', authenticate, reviewLimiter, controller.deleteReview);

export { toolReviewsRouter, reviewsRouter };