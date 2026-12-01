import { beforeEach, afterAll } from "vitest";

if (process.env.DB_NAME !== "sweety_test") {
  throw new Error(
    "Tests refused to run: expected the sweety_test database."
  );
}

const { pool } = await import("../src/config/database.js");

beforeEach(async () => {
  await pool.query(
    "TRUNCATE TABLE readings, users RESTART IDENTITY CASCADE"
  );
});

afterAll(async () => {
  await pool.end();
});
