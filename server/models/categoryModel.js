import pool from '../config/db.js';

export async function getAllCategories() {
  const [rows] = await pool.execute(
    `SELECT
       c.slug,
       c.name,
       c.short_description AS shortDescription,
       c.bg_color AS bgColor,
       c.icon_name AS iconName,
       COUNT(p.id) AS productCount
     FROM categories c
     LEFT JOIN products p ON p.category_slug = c.slug AND p.availability = 'Available'
     GROUP BY c.id, c.slug, c.name, c.short_description, c.bg_color, c.icon_name
     ORDER BY c.id ASC`
  );
  return rows.map((row) => ({
    ...row,
    productCount: Number(row.productCount),
    itemCountLabel: `${row.productCount} products`,
  }));
}

export async function getCategoryBySlug(slug) {
  const [rows] = await pool.execute(
    `SELECT
       c.slug,
       c.name,
       c.short_description AS shortDescription,
       c.bg_color AS bgColor,
       c.icon_name AS iconName,
       COUNT(p.id) AS productCount
     FROM categories c
     LEFT JOIN products p ON p.category_slug = c.slug AND p.availability = 'Available'
     WHERE c.slug = ?
     GROUP BY c.id, c.slug, c.name, c.short_description, c.bg_color, c.icon_name
     LIMIT 1`,
    [slug]
  );
  if (!rows[0]) return null;
  return {
    ...rows[0],
    productCount: Number(rows[0].productCount),
    itemCountLabel: `${rows[0].productCount} products`,
  };
}
