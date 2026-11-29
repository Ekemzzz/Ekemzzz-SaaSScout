import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middleware/auth.js';
import { submitLimiter, clickLimiter } from '../../middleware/rateLimit.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import {
  toolListQuerySchema,
  trendingQuerySchema,
  alternativesQuerySchema,
  compareQuerySchema,
  createToolSchema,
  updateToolSchema,
} from './tools.validation.js';
import * as controller from './tools.controller.js';

const router = Router();

router.get('/', validateQuery(toolListQuerySchema), controller.listTools);
// Static segments must be registered before /:slug so they are not swallowed.
router.get('/trending', validateQuery(trendingQuerySchema), controller.trending);
router.get('/compare', validateQuery(compareQuerySchema), controller.compare);
// Limiter sits after authenticate so anonymous probes don't burn the bucket.
router.post('/', authenticate, submitLimiter, validateBody(createToolSchema), controller.createTool);
router.post('/:slug/click', clickLimiter, controller.click);
router.get('/:slug', optionalAuthenticate, controller.getTool);
router.get('/:slug/alternatives', validateQuery(alternativesQuerySchema), controller.alternatives);
router.patch('/:id', authenticate, validateBody(updateToolSchema), controller.updateTool);
router.delete('/:id', authenticate, controller.deleteTool);

export { router as toolsRouter };
