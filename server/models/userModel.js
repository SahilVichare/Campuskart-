import pool from '../config/db.js';
import { parseJson } from '../utils/json.js';

export function formatUser(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    college: row.college,
    degree: row.degree,
    academicYear: row.academic_year,
    role: row.role,
    studentVerified: Boolean(row.student_verified),
    verificationStatus: row.verification_status,
    savedAddresses: parseJson(row.saved_addresses, []),
    createdAt: row.created_at,
  };
}

export async function findUserByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [email.toLowerCase().trim()]
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const [rows] = await pool.execute(
    'SELECT * FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return formatUser(rows[0]);
}

export async function createUser({
  name,
  email,
  passwordHash,
  phone,
  college,
  degree,
  academicYear,
}) {
  const [result] = await pool.execute(
    `INSERT INTO users (name, email, password_hash, phone, college, degree, academic_year, saved_addresses)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name.trim(),
      email.toLowerCase().trim(),
      passwordHash,
      phone.trim(),
      college || 'Atharva University, Mumbai',
      degree,
      academicYear,
      JSON.stringify([]),
    ]
  );
  return findUserById(result.insertId);
}

export async function updateUserById(id, updates) {
  const allowed = {
    name: 'name',
    phone: 'phone',
    college: 'college',
    degree: 'degree',
    academicYear: 'academic_year',
    savedAddresses: 'saved_addresses',
  };

  const setClauses = [];
  const params = [];

  for (const [key, column] of Object.entries(allowed)) {
    if (updates[key] !== undefined) {
      setClauses.push(`${column} = ?`);
      params.push(key === 'savedAddresses' ? JSON.stringify(updates[key]) : updates[key]);
    }
  }

  if (setClauses.length === 0) {
    return findUserById(id);
  }

  params.push(id);
  await pool.execute(
    `UPDATE users SET ${setClauses.join(', ')} WHERE id = ?`,
    params
  );
  return findUserById(id);
}
