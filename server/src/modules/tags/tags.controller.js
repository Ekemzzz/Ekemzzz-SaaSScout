import { asyncHandler } from '../../utils/asyncHandler.js';
import * as tagsService from './tags.service.js';

// GET /api/v1/tags
export const listTags = asyncHandler(async (req, res) => {
  const tags = await tagsService.listTags();
  res.status(200).json({ success: true, data: { tags } });
});
