import { pool } from "../config/database.js";

export async function getDailyReport(userId, date) {
  const result = await pool.query(
    `
      SELECT
        COUNT(*)::int AS count,
        MAX(value)::int AS highest,
        MIN(value)::int AS lowest,
        ROUND(AVG(value), 1)::float AS average
      FROM readings
      WHERE user_id = $1
        AND reading_date = $2
    `,
    [userId, date]
  );

  const readingsResult = await pool.query(
    `
      SELECT
        id,
        reading_date,
        slot,
        value,
        created_at,
        updated_at
      FROM readings
      WHERE user_id = $1
        AND reading_date = $2
      ORDER BY
        CASE slot
          WHEN 'MORNING' THEN 1
          WHEN 'AFTER_BREAKFAST' THEN 2
          WHEN 'AFTER_LUNCH' THEN 3
          WHEN 'AFTER_DINNER' THEN 4
        END
    `,
    [userId, date]
  );

  return {
    ...result.rows[0],
    readings: readingsResult.rows,
  };
}

export async function getPeriodReport(userId, startDate, endDate) {
  const result = await pool.query(
    `
      SELECT
        COUNT(*)::int AS count,
        MAX(value)::int AS highest,
        MIN(value)::int AS lowest,
        ROUND(AVG(value), 1)::float AS average
      FROM readings
      WHERE user_id = $1
        AND reading_date >= $2
        AND reading_date <= $3
    `,
    [userId, startDate, endDate]
  );

  return result.rows[0];
}