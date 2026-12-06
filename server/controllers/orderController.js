import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { parsePositiveInt, requireFields } from '../middleware/validate.js';
import { getCartByUserId } from '../models/cartModel.js';
import {
  createOrderTransaction,
  getOrderById,
  getOrdersByBuyerId,
  getOrdersBySellerId,
  updateOrderStatus,
} from '../models/orderModel.js';

const ORDER_STATUS_FLOW = [
  'Order Placed',
  'Confirmed',
  'Ready for Pickup / Shipped',
  'Delivered',
];

export const placeOrder = asyncHandler(async (req, res) => {
  requireFields(req.body, ['deliveryMethod', 'paymentMethod']);

  const { deliveryMethod, pickupSpot, address, paymentMethod, items: bodyItems } = req.body;

  if (!['campus-pickup', 'hostel-delivery'].includes(deliveryMethod)) {
    throw new AppError('Invalid deliveryMethod.', 400);
  }
  if (!['upi-demo', 'card-demo', 'cash-on-pickup'].includes(paymentMethod)) {
    throw new AppError('Invalid paymentMethod.', 400);
  }
  if (deliveryMethod === 'campus-pickup' && !pickupSpot) {
    throw new AppError('pickupSpot is required for campus pickup.', 400);
  }

  // Use explicit items if provided, otherwise fall back to the user's persisted cart
  let orderItems = bodyItems;
  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    const cart = await getCartByUserId(req.user.id);
    orderItems = cart.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  }

  if (orderItems.length === 0) {
    throw new AppError('Your cart is empty. Add items before placing an order.', 400);
  }

  for (const item of orderItems) {
    if (!item.productId) {
      throw new AppError('Each order item must include productId.', 400);
    }
    parsePositiveInt(item.quantity, 'quantity');
  }

  const order = await createOrderTransaction({
    buyerId: req.user.id,
    items: orderItems,
    deliveryMethod,
    pickupSpot,
    address,
    paymentMethod,
  });

  res.status(201).json({ success: true, order });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await getOrdersByBuyerId(req.user.id);
  res.json({ success: true, orders });
});

export const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await getOrdersBySellerId(req.user.id);
  res.json({ success: true, orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await getOrderById(req.params.orderId);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isBuyer = order.buyerId === String(req.user.id);
  const isSeller = order.items.some((item) => item.sellerId === String(req.user.id));
  const isAdmin = req.user.role === 'admin';

  if (!isBuyer && !isSeller && !isAdmin) {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  res.json({ success: true, order });
});

export const patchOrderStatus = asyncHandler(async (req, res) => {
  const order = await getOrderById(req.params.orderId);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isSeller = order.items.some((item) => item.sellerId === String(req.user.id));
  const isAdmin = req.user.role === 'admin';
  if (!isSeller && !isAdmin) {
    throw new AppError('Only the seller or an administrator can update order status.', 403);
  }

  let nextStatus = req.body.status;
  if (!nextStatus) {
    const idx = ORDER_STATUS_FLOW.indexOf(order.status);
    nextStatus =
      idx >= 0 && idx < ORDER_STATUS_FLOW.length - 1
        ? ORDER_STATUS_FLOW[idx + 1]
        : order.status;
  } else if (!ORDER_STATUS_FLOW.includes(nextStatus)) {
    throw new AppError('Invalid order status.', 400);
  }

  const updated = await updateOrderStatus(order.id, nextStatus);
  res.json({ success: true, order: updated });
});
