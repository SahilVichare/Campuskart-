import pool from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

function formatVerification(row, includeDocPath = false) {
  if (!row) return null;
  const formatted = {
    id: row.id,
    userId: String(row.user_id),
    fullName: row.full_name,
    college: row.college,
    degree: row.degree,
    academicYear: row.academic_year,
    documentName: row.document_name,
    documentDataUrl: row.document_path ? `/api/verifications/${row.id}/document` : '',
    status: row.status,
    adminNote: row.admin_note || undefined,
    submittedAt: row.submitted_at,
    reviewedAt: row.reviewed_at || undefined,
  };
  if (includeDocPath) {
    formatted.documentPath = row.document_path;
  }
  return formatted;
}

export async function submitVerificationRequest({
  userId,
  fullName,
  college,
  degree,
  academicYear,
  documentName,
  documentPath,
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.execute('DELETE FROM verification_requests WHERE user_id = ?', [userId]);

    const id = `ver-${Date.now()}-${Math.round(Math.random() * 1000)}`;
    await conn.execute(
      `INSERT INTO verification_requests (
        id, user_id, full_name, college, degree, academic_year,
        document_name, document_path, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        id,
        userId,
        fullName.trim(),
        college || 'Atharva University, Mumbai',
        degree,
        academicYear,
        documentName,
        documentPath || null,
      ]
    );

    await conn.execute(
      `UPDATE users
       SET degree = ?, academic_year = ?, student_verified = FALSE, verification_status = 'pending'
       WHERE id = ?`,
      [degree, academicYear, userId]
    );

    await conn.commit();
    return getVerificationById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getVerificationByUserId(userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM verification_requests WHERE user_id = ? ORDER BY submitted_at DESC LIMIT 1',
    [userId]
  );
  return formatVerification(rows[0]);
}

export async function getVerificationById(id, includeDocPath = false) {
  const [rows] = await pool.execute('SELECT * FROM verification_requests WHERE id = ? LIMIT 1', [
    id,
  ]);
  return formatVerification(rows[0], includeDocPath);
}

export async function listAllVerifications() {
  const [rows] = await pool.execute(
    'SELECT * FROM verification_requests ORDER BY FIELD(status, "pending", "rejected", "approved"), submitted_at DESC'
  );
  return rows.map((row) => formatVerification(row));
}

export async function reviewVerificationRequest(id, { status, adminNote }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      'SELECT * FROM verification_requests WHERE id = ? LIMIT 1 FOR UPDATE',
      [id]
    );
    const target = rows[0];
    if (!target) {
      throw new AppError('Verification request not found.', 404);
    }

    const note =
      adminNote ||
      (status === 'approved'
        ? 'Approved by administrator.'
        : 'Document unclear; please re-upload.');

    await conn.execute(
      `UPDATE verification_requests
       SET status = ?, admin_note = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, note, id]
    );

    await conn.execute(
      `UPDATE users
       SET student_verified = ?, verification_status = ?
       WHERE id = ?`,
      [status === 'approved' ? 1 : 0, status, target.user_id]
    );

    await conn.commit();
    return getVerificationById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
