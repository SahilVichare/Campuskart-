import pool from '../config/db.js';
import { parseJson } from '../utils/json.js';

function formatProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    categorySlug: row.category_slug,
    brand: row.brand,
    price: Number(row.price),
    originalPrice: row.original_price !== null ? Number(row.original_price) : undefined,
    condition: row.product_condition,
    stock: Number(row.stock),
    rating: Number(row.rating),
    images: parseJson(row.images, []),
    description: row.description,
    usageDuration: row.usage_duration || undefined,
    defects: row.defects,
    functionalStatus: row.functional_status,
    accessoriesIncluded: row.accessories_included,
    warrantyInfo: row.warranty_info || undefined,
    refurbishmentDetails: row.refurbishment_details || undefined,
    specifications: parseJson(row.specifications, {}),
    seller: {
      id: String(row.seller_id),
      name: row.seller_name,
      degree: row.seller_degree,
      college: row.seller_college,
      campusLocation: row.campus_location,
      rating: 4.9,
      memberSince: row.seller_created_at ? String(new Date(row.seller_created_at).getFullYear()) : '2026',
      studentVerified: Boolean(row.seller_verified),
    },
    availability: row.availability,
    sectionTag: row.section_tag,
    createdAt: row.created_at,
    salesCount: Number(row.sales_count),
    cartAddCount: Number(row.cart_add_count),
    pickupOptions: parseJson(row.pickup_options, []),
    tags: parseJson(row.tags, []),
    recommendedDegrees: parseJson(row.recommended_degrees, []),
  };
}

const PRODUCT_SELECT = `
  SELECT
    p.*,
    u.name AS seller_name,
    u.degree AS seller_degree,
    u.college AS seller_college,
    u.student_verified AS seller_verified,
    u.created_at AS seller_created_at
  FROM products p
  JOIN users u ON u.id = p.seller_id
`;

export async function listProducts(filters = {}) {
  const where = [];
  const params = [];

  if (filters.category) {
    where.push('p.category_slug = ?');
    params.push(filters.category);
  }
  if (filters.condition) {
    where.push('p.product_condition = ?');
    params.push(filters.condition);
  }
  if (filters.availability) {
    where.push('p.availability = ?');
    params.push(filters.availability);
  }
  if (filters.sellerId) {
    where.push('p.seller_id = ?');
    params.push(filters.sellerId);
  }
  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    where.push('p.price >= ?');
    params.push(Number(filters.minPrice));
  }
  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    where.push('p.price <= ?');
    params.push(Number(filters.maxPrice));
  }
  if (filters.q) {
    where.push('(p.name LIKE ? OR p.brand LIKE ? OR p.description LIKE ?)');
    const like = `%${filters.q.trim()}%`;
    params.push(like, like, like);
  }

  let orderBy = 'p.created_at DESC';
  if (filters.sort === 'price-asc') orderBy = 'p.price ASC';
  else if (filters.sort === 'price-desc') orderBy = 'p.price DESC';
  else if (filters.sort === 'trending') orderBy = '(p.sales_count * 3 + p.cart_add_count * 2) DESC, p.created_at DESC';

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.execute(`${PRODUCT_SELECT} ${whereSql} ORDER BY ${orderBy}`, params);
  return rows.map(formatProduct);
}

export async function getProductById(id) {
  const [rows] = await pool.execute(`${PRODUCT_SELECT} WHERE p.id = ? LIMIT 1`, [id]);
  return formatProduct(rows[0]);
}

export async function createProduct(data) {
  await pool.execute(
    `INSERT INTO products (
      id, seller_id, category_slug, name, brand, price, original_price,
      product_condition, stock, images, description, usage_duration, defects,
      functional_status, accessories_included, warranty_info, refurbishment_details,
      specifications, campus_location, pickup_options, tags, recommended_degrees,
      availability, section_tag
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.id,
      data.sellerId,
      data.categorySlug,
      data.name,
      data.brand || 'Generic',
      data.price,
      data.originalPrice ?? null,
      data.condition || 'Good',
      data.stock ?? 1,
      JSON.stringify(data.images || []),
      data.description,
      data.usageDuration || null,
      data.defects || 'None reported by seller.',
      data.functionalStatus || 'Tested by seller prior to listing.',
      data.accessoriesIncluded || 'Item as pictured.',
      data.warrantyInfo || null,
      data.refurbishmentDetails || null,
      JSON.stringify(data.specifications || {}),
      data.campusLocation,
      JSON.stringify(data.pickupOptions || [data.campusLocation]),
      JSON.stringify(data.tags || []),
      JSON.stringify(data.recommendedDegrees || []),
      data.stock > 0 ? 'Available' : 'Out of Stock',
      data.sectionTag || 'recently-listed',
    ]
  );
  return getProductById(data.id);
}

export async function updateProductById(id, updates) {
  const fieldMap = {
    name: 'name',
    brand: 'brand',
    price: 'price',
    originalPrice: 'original_price',
    condition: 'product_condition',
    stock: 'stock',
    description: 'description',
    usageDuration: 'usage_duration',
    defects: 'defects',
    functionalStatus: 'functional_status',
    accessoriesIncluded: 'accessories_included',
    campusLocation: 'campus_location',
    availability: 'availability',
  };

  const jsonFields = {
    images: 'images',
    specifications: 'specifications',
    pickupOptions: 'pickup_options',
    tags: 'tags',
    recommendedDegrees: 'recommended_degrees',
  };

  const setClauses = [];
  const params = [];

  for (const [key, col] of Object.entries(fieldMap)) {
    if (updates[key] !== undefined) {
      setClauses.push(`${col} = ?`);
      params.push(updates[key]);
    }
  }

  for (const [key, col] of Object.entries(jsonFields)) {
    if (updates[key] !== undefined) {
      setClauses.push(`${col} = ?`);
      params.push(JSON.stringify(updates[key]));
    }
  }

  if (setClauses.length === 0) {
    return getProductById(id);
  }

  params.push(id);
  await pool.execute(`UPDATE products SET ${setClauses.join(', ')} WHERE id = ?`, params);
  return getProductById(id);
}

export async function deleteProductById(id) {
  const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
