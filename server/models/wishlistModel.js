import pool from '../config/db.js';
import { parseJson } from '../utils/json.js';

export async function getWishlistByUserId(userId) {
  const [rows] = await pool.execute(
    `SELECT
       w.product_id AS productId,
       w.created_at AS savedAt,
       p.name,
       p.price,
       p.original_price AS originalPrice,
       p.product_condition AS conditionLabel,
       p.stock,
       p.availability,
       p.images,
       p.category_slug AS categorySlug
     FROM wishlist w
     JOIN products p ON p.id = w.product_id
     WHERE w.user_id = ?
     ORDER BY w.created_at DESC`,
    [userId]
  );

  return rows.map((row) => ({
    productId: row.productId,
    savedAt: row.savedAt,
    name: row.name,
    price: Number(row.price),
    originalPrice: row.originalPrice !== null ? Number(row.originalPrice) : undefined,
    condition: row.conditionLabel,
    stock: Number(row.stock),
    availability: row.availability,
    image: parseJson(row.images, [])[0] || '',
    categorySlug: row.categorySlug,
  }));
}

export async function toggleWishlistItem(userId, productId) {
  const [existing] = await pool.execute(
    'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ? LIMIT 1',
    [userId, productId]
  );

  let wishlisted = false;
  if (existing[0]) {
    await pool.execute('DELETE FROM wishlist WHERE id = ?', [existing[0].id]);
  } else {
    await pool.execute('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [
      userId,
      productId,
    ]);
    wishlisted = true;
  }

  const items = await getWishlistByUserId(userId);
  return { wishlisted, items };
}

export async function removeWishlistItem(userId, productId) {
  await pool.execute('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [
    userId,
    productId,
  ]);
  return getWishlistByUserId(userId);
}
