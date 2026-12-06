import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import {
  parseNonNegativeNumber,
  parsePositiveInt,
  requireFields,
} from '../middleware/validate.js';
import { getCategoryBySlug } from '../models/categoryModel.js';
import {
  createProduct,
  deleteProductById,
  getProductById,
  listProducts,
  updateProductById,
} from '../models/productModel.js';

const PROHIBITED_CLOTHING_TERMS = [
  'shirt',
  't-shirt',
  'tshirt',
  'jeans',
  'trouser',
  'dress',
  'jacket',
  'hoodie',
  'kurti',
  'garment',
  'clothing',
];

function assertNoProhibitedClothing(name, description) {
  const combined = `${name} ${description}`.toLowerCase();
  const matched = PROHIBITED_CLOTHING_TERMS.find((term) =>
    new RegExp(`\\b${term}s?\\b`, 'i').test(combined)
  );
  if (matched) {
    throw new AppError(
      'Clothing and garments are not allowed. Footwear, jewellery, and other items are permitted.',
      400
    );
  }
}

export const getProducts = asyncHandler(async (req, res) => {
  const products = await listProducts({
    category: req.query.category,
    condition: req.query.condition,
    availability: req.query.availability,
    sellerId: req.query.sellerId,
    minPrice: req.query.minPrice,
    maxPrice: req.query.maxPrice,
    q: req.query.q,
    sort: req.query.sort,
  });
  res.json({ success: true, products });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  res.json({ success: true, product });
});

export const createProductListing = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name', 'categorySlug', 'price', 'description', 'campusLocation']);

  const { name, categorySlug, price, originalPrice, stock, description } = req.body;

  assertNoProhibitedClothing(name, description);

  const category = await getCategoryBySlug(categorySlug);
  if (!category) {
    throw new AppError('Invalid category slug.', 400);
  }

  const numericPrice = parseNonNegativeNumber(price, 'price');
  const numericOriginalPrice =
    originalPrice !== undefined && originalPrice !== null && originalPrice !== ''
      ? parseNonNegativeNumber(originalPrice, 'originalPrice')
      : undefined;
  const numericStock = stock !== undefined ? parsePositiveInt(stock, 'stock') : 1;

  const slugBase = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const id = `${slugBase || 'item'}-${Date.now().toString().slice(-6)}`;

  const product = await createProduct({
    ...req.body,
    id,
    sellerId: req.user.id,
    price: numericPrice,
    originalPrice: numericOriginalPrice,
    stock: numericStock,
  });

  res.status(201).json({ success: true, product });
});

export const updateProductListing = asyncHandler(async (req, res) => {
  const existing = await getProductById(req.params.id);
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  if (existing.seller.id !== String(req.user.id) && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to edit this listing.', 403);
  }

  const updates = { ...req.body };
  if (updates.name || updates.description) {
    assertNoProhibitedClothing(
      updates.name ?? existing.name,
      updates.description ?? existing.description
    );
  }
  if (updates.price !== undefined) {
    updates.price = parseNonNegativeNumber(updates.price, 'price');
  }
  if (updates.stock !== undefined) {
    const stockVal = Number(updates.stock);
    if (!Number.isInteger(stockVal) || stockVal < 0) {
      throw new AppError('stock must be a non-negative integer.', 400);
    }
    updates.stock = stockVal;
    if (stockVal === 0 && !updates.availability) {
      updates.availability = 'Out of Stock';
    }
  }

  const product = await updateProductById(req.params.id, updates);
  res.json({ success: true, product });
});

export const deleteProductListing = asyncHandler(async (req, res) => {
  const existing = await getProductById(req.params.id);
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  if (existing.seller.id !== String(req.user.id) && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to delete this listing.', 403);
  }

  await deleteProductById(req.params.id);
  res.json({ success: true, message: 'Listing removed.' });
});
