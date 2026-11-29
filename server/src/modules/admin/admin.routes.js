import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import {
  ping,
  listSubmissions,
  getSubmission,
  approveSubmission,
  rejectSubmission,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listUsers,
  updateUserRole,
  stats,
} from './admin.controller.js';
import {
  queueQuerySchema,
  usersQuerySchema,
  rejectSchema,
  createCategorySchema,
  updateCategorySchema,
  updateRoleSchema,
} from './admin.validation.js';

const router = Router();

// Every admin route requires a valid access token AND the ADMIN role.
router.use(authenticate, requireAdmin);

router.get('/ping', ping);
router.get('/stats', stats);

// Moderation queue — static segments before /:id so 'stats' style paths
// never collide; approve/reject are two-segment suffixes, safe by depth.
router.get('/submissions', validateQuery(queueQuerySchema), listSubmissions);
router.get('/submissions/:id', getSubmission);
router.post('/submissions/:id/approve', approveSubmission);
router.post('/submissions/:id/reject', validateBody(rejectSchema), rejectSubmission);

// Category CRUD (admin view counts tools of ALL statuses).
router.get('/categories', listCategories);
router.post('/categories', validateBody(createCategorySchema), createCategory);
router.patch('/categories/:id', validateBody(updateCategorySchema), updateCategory);
router.delete('/categories/:id', deleteCategory);

// User management — role changes only, self-change refused in the service.
router.get('/users', validateQuery(usersQuerySchema), listUsers);
router.patch('/users/:id', validateBody(updateRoleSchema), updateUserRole);

export { router as adminRouter };