import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "../src/config/database.js";

dotenv.config();

async function migrate(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Resolve from the server package directory in both tsx and compiled runs.
    const migrationDirectory = path.resolve(process.cwd(), "database", "migrations");

    const files = (await fs.readdir(migrationDirectory))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const existing = await client.query(
      "SELECT filename FROM schema_migrations"
    );

    const executedMigrations = new Set(
      existing.rows.map((row) => row.filename)
    );

    for (const file of files) {
      if (executedMigrations.has(file)) {
        console.log(`Already applied: ${file}`);
        continue;
      }

      const filePath = path.join(migrationDirectory, file);
      const sql = await fs.readFile(filePath, "utf8");

      await client.query("BEGIN");

      try {
        await client.query(sql);

        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [file]
        );

        await client.query("COMMIT");
        console.log(`Successfully applied: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    console.log("Database migrations completed.");
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error: unknown) => {
  console.error("Migration failed:", error);
  process.exitCode = 1;
});
