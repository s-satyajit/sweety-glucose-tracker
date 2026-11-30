import { pool } from "../config/database.js";

export async function getReadingStats(userId, startDate, endDate) {
  const result = await pool.query(
    `SELECT
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value)::numeric, 1) AS average,
       COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2::date
       AND reading_date < $3::date`,
    [userId, startDate, endDate]
  );

  return result.rows[0];
}

export async function getDailyReadings(userId, date) {
  const result = await pool.query(
    `SELECT
       id,
       reading_date::text AS reading_date,
       slot,
       value,
       created_at,
       updated_at
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2::date
     ORDER BY
       CASE slot
         WHEN 'MORNING' THEN 1
         WHEN 'AFTER_BREAKFAST' THEN 2
         WHEN 'AFTER_LUNCH' THEN 3
         WHEN 'AFTER_DINNER' THEN 4
       END`,
    [userId, date]
  );

  return result.rows;
}

export async function getPreviousMonthRange() {
  const result = await pool.query(
    `SELECT
       (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::date::text
         AS start_date,
       DATE_TRUNC('month', CURRENT_DATE)::date::text
         AS end_date`
  );

  return result.rows[0];
}