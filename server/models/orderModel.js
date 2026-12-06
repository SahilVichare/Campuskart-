import pool from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { parseJson } from '../utils/json.js';

function formatOrder(orderRow, itemRows) {
  return {
    id: orderRow.id,
    buyerId: String(orderRow.buyer_id),
    createdAt: orderRow.created_at,
    subtotal: Number(orderRow.subtotal),
    deliveryCharge: Number(orderRow.delivery_charge),
    total: Number(orderRow.total),
    deliveryMethod: orderRow.delivery_method,
    pickupSpot: orderRow.pickup_spot || undefined,
    address: parseJson(orderRow.shipping_address, undefined),
    paymentMethod: orderRow.payment_method,
    status: orderRow.status,
    paymentDemoNote: orderRow.payment_note,
    items: itemRows.map((item) => ({
      productId: item.product_id,
      sellerId: String(item.seller_id),
      name: item.product_name,
      price: Number(item.unit_price),
      quantity: Number(item.quantity),
      image: item.image_url,
      condition: item.product_condition,
      sellerLocation: item.seller_location,
    })),
  };
}

export async function createOrderTransaction({
  buyerId,
  items,
  deliveryMethod,
  pickupSpot,
  address,
  paymentMethod,
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let subtotal = 0;
    const resolvedItems = [];

    for (const reqItem of items) {
      const [prodRows] = await conn.execute(
        `SELECT id, seller_id, name, price, stock, availability, product_condition, images, campus_location
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [reqItem.productId]
      );

      const prod = prodRows[0];
      if (!prod) {
        throw new AppError(`Product not found: ${reqItem.productId}`, 404);
      }

      if (String(prod.seller_id) === String(buyerId)) {
        throw new AppError(`You cannot purchase your own listing: "${prod.name}".`, 400);
      }

      const qty = Number(reqItem.quantity);
      if (prod.stock < qty || prod.availability === 'Out of Stock' || prod.availability === 'Sold') {
        throw new AppError(
          `Insufficient stock for "${prod.name}". Available: ${prod.stock}.`,
          409
        );
      }

      const unitPrice = Number(prod.price);
      subtotal += unitPrice * qty;

      const nextStock = prod.stock - qty;
      const nextAvailability = nextStock === 0 ? 'Out of Stock' : prod.availability;

      await conn.execute(
        `UPDATE products
         SET stock = ?, availability = ?, sales_count = sales_count + ?
         WHERE id = ?`,
        [nextStock, nextAvailability, qty, prod.id]
      );

      const images = parseJson(prod.images, []);
      resolvedItems.push({
        productId: prod.id,
        sellerId: prod.seller_id,
        productName: prod.name,
        unitPrice,
        quantity: qty,
        imageUrl: images[0] || '',
        condition: prod.product_condition,
        sellerLocation: prod.campus_location,
      });
    }

    const deliveryCharge = deliveryMethod === 'campus-pickup' || subtotal >= 1500 ? 0 : 40;
    const total = subtotal + deliveryCharge;
    const orderId = `CK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    await conn.execute(
      `INSERT INTO orders (
        id, buyer_id, subtotal, delivery_charge, total, delivery_method,
        pickup_spot, shipping_address, payment_method, status, payment_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Order Placed', ?)`,
      [
        orderId,
        buyerId,
        subtotal,
        deliveryCharge,
        total,
        deliveryMethod,
        deliveryMethod === 'campus-pickup' ? pickupSpot || null : null,
        address ? JSON.stringify(address) : null,
        paymentMethod,
        'Campus Kart order confirmed.',
      ]
    );

    for (const item of resolvedItems) {
      await conn.execute(
        `INSERT INTO order_items (
          order_id, product_id, seller_id, product_name, unit_price, quantity,
          image_url, product_condition, seller_location
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.sellerId,
          item.productName,
          item.unitPrice,
          item.quantity,
          item.imageUrl,
          item.condition,
          item.sellerLocation,
        ]
      );
    }

    // Clear buyer's cart items inside the same transaction
    await conn.execute(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       WHERE c.user_id = ?`,
      [buyerId]
    );

    await conn.commit();
    return getOrderById(orderId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getOrderById(orderId) {
  const [orderRows] = await pool.execute('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId]);
  if (!orderRows[0]) return null;

  const [itemRows] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  return formatOrder(orderRows[0], itemRows);
}

export async function getOrdersByBuyerId(buyerId) {
  const [orderRows] = await pool.execute(
    'SELECT * FROM orders WHERE buyer_id = ? ORDER BY created_at DESC',
    [buyerId]
  );
  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(', ');
  const [itemRows] = await pool.execute(
    `SELECT * FROM order_items WHERE order_id IN (${placeholders})`,
    orderIds
  );

  return orderRows.map((order) =>
    formatOrder(
      order,
      itemRows.filter((item) => item.order_id === order.id)
    )
  );
}

export async function getOrdersBySellerId(sellerId) {
  const [orderRows] = await pool.execute(
    `SELECT DISTINCT o.*
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     WHERE oi.seller_id = ?
     ORDER BY o.created_at DESC`,
    [sellerId]
  );
  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(', ');
  const [itemRows] = await pool.execute(
    `SELECT * FROM order_items WHERE order_id IN (${placeholders}) AND seller_id = ?`,
    [...orderIds, sellerId]
  );

  return orderRows.map((order) =>
    formatOrder(
      order,
      itemRows.filter((item) => item.order_id === order.id)
    )
  );
}

export async function updateOrderStatus(orderId, status) {
  await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  return getOrderById(orderId);
}
