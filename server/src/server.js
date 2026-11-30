import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { pool, checkDatabaseConnection } from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be a valid port number.");
}

let server;
let isShuttingDown = false;

async function startServer() {
  try {
    await checkDatabaseConnection();

    server = app.listen(PORT, () => {
      console.log(`Sweety API running at http://localhost:${PORT}`);
      console.log("PostgreSQL connection verified.");
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    await pool.end();
    process.exitCode = 1;
  }
}

async function shutdown(signal) {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully...`);

  if (!server) {
    await pool.end();
    process.exitCode = 0;
    return;
  }

  server.close(async (error) => {
    if (error) {
      console.error("Error closing HTTP server:", error);
      process.exitCode = 1;
    }

    try {
      await pool.end();
      console.log("PostgreSQL pool closed.");
    } catch (poolError) {
      console.error("Error closing PostgreSQL pool:", poolError);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
