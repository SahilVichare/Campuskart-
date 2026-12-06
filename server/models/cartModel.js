import pool from '../config/db.js';
import { parseJson } from '../utils/json.js';

async function getOrCreateCartId(userId) {
  const [rows] = await pool.execute('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [userId]);
  if (rows[0]) return rows[0].id;

  const [result] = await pool.execute('INSERT INTO carts (user_id) VALUES (?)', [userId]);
  return result.insertId;
}

export async function getCartByUserId(userId) {
  const cartId = await getOrCreateCartId(userId);
  const [rows] = await pool.execute(
    `SELECT
       ci.product_id AS productId,
       ci.quantity,
       p.name,
       p.price,
       p.stock,
       p.availability,
       p.product_condition AS conditionLabel,
       p.images,
       p.campus_location AS campusLocation
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at DESC`,
    [cartId]
  );

  const items = rows.map((row) => {
    const images = parseJson(row.images, []);
    return {
      productId: row.productId,
      quantity: Number(row.quantity),
      name: row.name,
      price: Number(row.price),
      stock: Number(row.stock),
      availability: row.availability,
      condition: row.conditionLabel,
      image: images[0] || '',
      campusLocation: row.campusLocation,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return { cartId: String(cartId), items, count, subtotal };
}

export async function addOrIncrementCartItem(userId, productId, quantityToAdd = 1) {
  const cartId = await getOrCreateCartId(userId);
  const [existing] = await pool.execute(
    'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1',
    [cartId, productId]
  );

  if (existing[0]) {
    const nextQty = Number(existing[0].quantity) + quantityToAdd;
    await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [nextQty, existing[0].id]);
  } else {
    await pool.execute(
      'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
      [cartId, productId, quantityToAdd]
    );
  }

  await pool.execute('UPDATE products SET cart_add_count = cart_add_count + 1 WHERE id = ?', [
    productId,
  ]);

  return getCartByUserId(userId);
}

export async function setCartItemQuantity(userId, productId, quantity) {
  const cartId = await getOrCreateCartId(userId);
  if (quantity <= 0) {
    await pool.execute('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [
      cartId,
      productId,
    ]);
  } else {
    const [existing] = await pool.execute(
      'SELECT id FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1',
      [cartId, productId]
    );
    if (existing[0]) {
      await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [
        quantity,
        existing[0].id,
      ]);
    } else {
      await pool.execute(
        'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
        [cartId, productId, quantity]
      );
    }
  }
  return getCartByUserId(userId);
}

export async function removeCartItem(userId, productId) {
  const cartId = await getOrCreateCartId(userId);
  await pool.execute('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [
    cartId,
    productId,
  ]);
  return getCartByUserId(userId);
}

export async function clearCartByUserId(userId) {
  const cartId = await getOrCreateCartId(userId);
  await pool.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
  return getCartByUserId(userId);
}
