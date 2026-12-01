import { defineConfig } from "vitest/config";
import dotenv from "dotenv";

dotenv.config({
  path: ".env.test",
  override: true,
});

if (process.env.DB_NAME !== "sweety_test") {
  throw new Error(
    "Unsafe test configuration: DB_NAME must be sweety_test."
  );
}

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    testTimeout: 15000,
    hookTimeout: 15000,
    fileParallelism: false,
  },
});
