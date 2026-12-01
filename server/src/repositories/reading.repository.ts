import { pool } from "../config/database.js";
import type { ReadingSlot } from "../validators/reading.validator.js";

export interface ReadingRow {
  id: string;
  reading_date: string | Date;
  slot: ReadingSlot;
  value: number;
  created_at: Date;
  updated_at: Date;
}

interface ReadingInput {
  userId: string;
  readingDate: string;
  slot: ReadingSlot;
  value: number;
}

export async function getDatabaseToday(): Promise<string> {
  const result = await pool.query<{ today: string }>(
    "SELECT CURRENT_DATE::text AS today"
  );

  return result.rows[0].today;
}

export async function findReadingBySlot(
  userId: string,
  date: string,
  slot: ReadingSlot
): Promise<{ id: string } | null> {
  const result = await pool.query<{ id: string }>(
    `SELECT id
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2
       AND slot = $3`,
    [userId, date, slot]
  );

  return result.rows[0] || null;
}

export async function countReadingsForDate(
  userId: string,
  date: string
): Promise<number> {
  const result = await pool.query<{ count: number }>(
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
}: ReadingInput): Promise<ReadingRow> {
  const result = await pool.query<ReadingRow>(
    `INSERT INTO readings (
       user_id,
       reading_date,
       slot,
       value
     )
     VALUES ($1, $2, $3, $4)
     RETURNING
       id,
       reading_date::text AS reading_date,
       slot,
       value,
       created_at,
       updated_at`,
    [userId, readingDate, slot, value]
  );

  return result.rows[0];
}

export async function findReadingsByUser(
  userId: string
): Promise<ReadingRow[]> {
  const result = await pool.query<ReadingRow>(
    `SELECT
       id,
       reading_date::text AS reading_date,
       slot,
       value,
       created_at,
       updated_at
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

export async function findReadingById(
  userId: string,
  readingId: string
): Promise<ReadingRow | null> {
  const result = await pool.query<ReadingRow>(
    `SELECT
       id,
       reading_date::text AS reading_date,
       slot,
       value,
       created_at,
       updated_at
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
}: ReadingInput & { readingId: string }): Promise<ReadingRow | null> {
  const result = await pool.query<ReadingRow>(
    `UPDATE readings
     SET reading_date = $1,
         slot = $2,
         value = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5
     RETURNING
       id,
       reading_date::text AS reading_date,
       slot,
       value,
       created_at,
       updated_at`,
    [readingDate, slot, value, readingId, userId]
  );

  return result.rows[0] || null;
}

export async function deleteReadingById(
  userId: string,
  readingId: string
): Promise<{ id: string } | null> {
  const result = await pool.query<{ id: string }>(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [readingId, userId]
  );

  return result.rows[0] || null;
}
