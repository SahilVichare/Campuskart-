import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { parsePositiveInt, requireFields } from '../middleware/validate.js';
import {
  addOrIncrementCartItem,
  clearCartByUserId,
  getCartByUserId,
  removeCartItem,
  setCartItemQuantity,
} from '../models/cartModel.js';
import { getProductById } from '../models/productModel.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartByUserId(req.user.id);
  res.json({ success: true, cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  requireFields(req.body, ['productId']);
  const { productId, quantity = 1 } = req.body;
  const qtyToAdd = parsePositiveInt(quantity, 'quantity');

  const product = await getProductById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  if (product.stock <= 0 || product.availability === 'Out of Stock' || product.availability === 'Sold') {
    throw new AppError(`"${product.name}" is currently Out of Stock.`, 400);
  }
  if (product.seller.id === String(req.user.id)) {
    throw new AppError('You cannot add your own listing to your cart.', 400);
  }

  const currentCart = await getCartByUserId(req.user.id);
  const existingItem = currentCart.items.find((i) => i.productId === productId);
  const currentQty = existingItem ? existingItem.quantity : 0;

  if (currentQty + qtyToAdd > product.stock) {
    throw new AppError(
      `Only ${product.stock} unit(s) of "${product.name}" available in stock.`,
      400
    );
  }

  const cart = await addOrIncrementCartItem(req.user.id, productId, qtyToAdd);
  res.status(201).json({ success: true, cart });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new AppError('quantity must be a non-negative integer.', 400);
  }

  if (quantity > 0) {
    const product = await getProductById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }
    if (quantity > product.stock) {
      throw new AppError(
        `Only ${product.stock} unit(s) of "${product.name}" available in stock.`,
        400
      );
    }
  }

  const cart = await setCartItemQuantity(req.user.id, productId, quantity);
  res.json({ success: true, cart });
});

export const deleteCartItem = asyncHandler(async (req, res) => {
  const cart = await removeCartItem(req.user.id, req.params.productId);
  res.json({ success: true, cart });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await clearCartByUserId(req.user.id);
  res.json({ success: true, cart });
});
