import { asyncHandler } from '../../utils/asyncHandler.js';
import * as categoriesService from './categories.service.js';

// GET /api/v1/categories
export const listCategories = asyncHandler(async (req, res) => {
  const categories = await categoriesService.listCategories();
  res.status(200).json({ success: true, data: { categories } });
});

// GET /api/v1/categories/:slug
export const getCategory = asyncHandler(async (req, res) => {
  const category = await categoriesService.getCategoryBySlug(req.params.slug);
  res.status(200).json({ success: true, data: { category } });
});
