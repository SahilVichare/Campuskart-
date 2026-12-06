import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import { getProductById } from '../models/productModel.js';
import {
  getWishlistByUserId,
  removeWishlistItem,
  toggleWishlistItem,
} from '../models/wishlistModel.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const items = await getWishlistByUserId(req.user.id);
  res.json({ success: true, items });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  requireFields(req.body, ['productId']);
  const { productId } = req.body;

  const product = await getProductById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const result = await toggleWishlistItem(req.user.id, productId);
  res.json({ success: true, ...result });
});

export const deleteWishlistItem = asyncHandler(async (req, res) => {
  const items = await removeWishlistItem(req.user.id, req.params.productId);
  res.json({ success: true, items });
});
