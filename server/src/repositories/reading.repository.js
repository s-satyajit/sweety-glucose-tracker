import { pool } from "../config/database.js";

export async function getDatabaseToday() {
  const result = await pool.query(
    "SELECT CURRENT_DATE::text AS today"
  );

  return result.rows[0].today;
}

export async function findReadingBySlot(userId, date, slot) {
  const result = await pool.query(
    `SELECT id
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2
       AND slot = $3`,
    [userId, date, slot]
  );

  return result.rows[0] || null;
}

export async function countReadingsForDate(userId, date) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2`,
    [userId, date]
  );

  return result.rows[0].count;
}

export async function createReading({
  userId,
  readingDate,
  slot,
  value,
}) {
  const result = await pool.query(
    `INSERT INTO readings (
       user_id,
       reading_date,
       slot,
       value
     )
     VALUES ($1, $2, $3, $4)
     RETURNING id, reading_date, slot, value, created_at, updated_at`,
    [userId, readingDate, slot, value]
  );

  return result.rows[0];
}

export async function findReadingsByUser(userId) {
  const result = await pool.query(
    `SELECT id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE user_id = $1
     ORDER BY reading_date DESC,
       CASE slot
         WHEN 'MORNING' THEN 1
         WHEN 'AFTER_BREAKFAST' THEN 2
         WHEN 'AFTER_LUNCH' THEN 3
         WHEN 'AFTER_DINNER' THEN 4
       END`,
    [userId]
  );

  return result.rows;
}

export async function findReadingById(userId, readingId) {
  const result = await pool.query(
    `SELECT id, reading_date, slot, value, created_at, updated_at
     FROM readings
     WHERE id = $1 AND user_id = $2`,
    [readingId, userId]
  );

  return result.rows[0] || null;
}

export async function updateReadingById({
  userId,
  readingId,
  readingDate,
  slot,
  value,
}) {
  const result = await pool.query(
    `UPDATE readings
     SET reading_date = $1,
         slot = $2,
         value = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5
     RETURNING id, reading_date, slot, value, created_at, updated_at`,
    [readingDate, slot, value, readingId, userId]
  );

  return result.rows[0] || null;
}

export async function deleteReadingById(userId, readingId) {
  const result = await pool.query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [readingId, userId]
  );

  return result.rows[0] || null;
}
