import { pool } from "../config/database.js";

export interface ReportSummary {
  count: number;
  highest: number | null;
  lowest: number | null;
  average: number | null;
}

export async function getDailyReport(userId: string, date: string) {
  const result = await pool.query<ReportSummary>(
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
        reading_date::text AS reading_date,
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

export async function getPeriodReport(
  userId: string,
  startDate: string,
  endDate: string
): Promise<ReportSummary> {
  const result = await pool.query<ReportSummary>(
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
