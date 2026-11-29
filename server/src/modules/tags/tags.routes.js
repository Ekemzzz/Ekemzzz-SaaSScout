import { Router } from 'express';
import * as controller from './tags.controller.js';

const router = Router();

router.get('/', controller.listTags);

export { router as tagsRouter };
