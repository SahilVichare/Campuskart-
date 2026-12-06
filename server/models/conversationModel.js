import pool from '../config/db.js';
import { parseJson } from '../utils/json.js';

function formatMessage(row, buyerId) {
  return {
    id: String(row.id),
    conversationId: String(row.conversation_id),
    senderId: String(row.sender_id),
    sender: String(row.sender_id) === String(buyerId) ? 'buyer' : 'seller',
    text: row.body,
    isRead: Boolean(row.is_read),
    timestamp: row.created_at,
  };
}

function formatConversation(row, messageRows) {
  const images = parseJson(row.product_images, []);
  return {
    id: String(row.id),
    productId: row.product_id,
    productName: row.product_name,
    productPrice: Number(row.product_price),
    productImage: images[0] || '',
    buyerId: String(row.buyer_id),
    buyerName: row.buyer_name,
    sellerId: String(row.seller_id),
    sellerName: row.seller_name,
    sellerDegree: row.seller_degree,
    sellerCollege: row.seller_college,
    sellerVerified: Boolean(row.seller_verified),
    blocked: Boolean(row.is_blocked),
    reported: Boolean(row.is_reported),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    messages: messageRows.map((m) => formatMessage(m, row.buyer_id)),
  };
}

const CONVERSATION_SELECT = `
  SELECT
    c.*,
    p.name AS product_name,
    p.price AS product_price,
    p.images AS product_images,
    b.name AS buyer_name,
    s.name AS seller_name,
    s.degree AS seller_degree,
    s.college AS seller_college,
    s.student_verified AS seller_verified
  FROM conversations c
  JOIN products p ON p.id = c.product_id
  JOIN users b ON b.id = c.buyer_id
  JOIN users s ON s.id = c.seller_id
`;

export async function getConversationById(conversationId) {
  const [rows] = await pool.execute(`${CONVERSATION_SELECT} WHERE c.id = ? LIMIT 1`, [
    conversationId,
  ]);
  if (!rows[0]) return null;

  const [messages] = await pool.execute(
    'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC, id ASC',
    [conversationId]
  );

  return formatConversation(rows[0], messages);
}

export async function findOrCreateConversation({ productId, buyerId, sellerId }) {
  const [existing] = await pool.execute(
    'SELECT id FROM conversations WHERE product_id = ? AND buyer_id = ? LIMIT 1',
    [productId, buyerId]
  );

  if (existing[0]) {
    return getConversationById(existing[0].id);
  }

  const [result] = await pool.execute(
    'INSERT INTO conversations (product_id, buyer_id, seller_id) VALUES (?, ?, ?)',
    [productId, buyerId, sellerId]
  );

  return getConversationById(result.insertId);
}

export async function listConversationsForUser(userId) {
  const [rows] = await pool.execute(
    `${CONVERSATION_SELECT}
     WHERE c.buyer_id = ? OR c.seller_id = ?
     ORDER BY c.updated_at DESC`,
    [userId, userId]
  );

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(', ');
  const [messages] = await pool.execute(
    `SELECT * FROM messages WHERE conversation_id IN (${placeholders}) ORDER BY created_at ASC, id ASC`,
    ids
  );

  return rows.map((row) =>
    formatConversation(
      row,
      messages.filter((m) => m.conversation_id === row.id)
    )
  );
}

export async function createMessage({ conversationId, senderId, body }) {
  const [result] = await pool.execute(
    'INSERT INTO messages (conversation_id, sender_id, body) VALUES (?, ?, ?)',
    [conversationId, senderId, body.trim()]
  );

  await pool.execute('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
    conversationId,
  ]);

  const [rows] = await pool.execute('SELECT * FROM messages WHERE id = ? LIMIT 1', [
    result.insertId,
  ]);
  const [convRows] = await pool.execute('SELECT buyer_id FROM conversations WHERE id = ? LIMIT 1', [
    conversationId,
  ]);
  return formatMessage(rows[0], convRows[0]?.buyer_id);
}

export async function toggleConversationBlock(conversationId, isBlocked) {
  await pool.execute('UPDATE conversations SET is_blocked = ? WHERE id = ?', [
    isBlocked ? 1 : 0,
    conversationId,
  ]);
  return getConversationById(conversationId);
}

export async function reportConversation(conversationId) {
  await pool.execute('UPDATE conversations SET is_reported = 1 WHERE id = ?', [conversationId]);
  return getConversationById(conversationId);
}
