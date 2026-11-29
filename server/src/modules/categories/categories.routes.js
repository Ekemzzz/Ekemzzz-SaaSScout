import { Router } from 'express';
import * as controller from './categories.controller.js';

const router = Router();

router.get('/', controller.listCategories);
router.get('/:slug', controller.getCategory);

export { router as categoriesRouter };
