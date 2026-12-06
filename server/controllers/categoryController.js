import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { getAllCategories, getCategoryBySlug } from '../models/categoryModel.js';

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await getAllCategories();
  res.json({ success: true, categories });
});

export const getCategory = asyncHandler(async (req, res) => {
  const category = await getCategoryBySlug(req.params.slug);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }
  res.json({ success: true, category });
});
