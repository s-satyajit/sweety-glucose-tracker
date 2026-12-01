import bcrypt from "bcrypt";
import { pool } from "../src/config/database.js";

const DEMO_USER = {
  name: "Sweety Demo User",
  email: "demo@sweety.local",
  password: "DemoPass123!",
};

const READING_HISTORY = [
  {
    daysAgo: 6,
    values: [102, 148, 132, 118],
  },
  {
    daysAgo: 5,
    values: [98, 142, 128, 115],
  },
  {
    daysAgo: 4,
    values: [105, 151, 135, 120],
  },
  {
    daysAgo: 3,
    values: [96, 139, 126, 112],
  },
  {
    daysAgo: 2,
    values: [101, 145, 130, 117],
  },
  {
    daysAgo: 1,
    values: [99, 143, 129, 114],
  },
  {
    daysAgo: 0,
    values: [95, 140, 125, 110],
  },
];

const SLOTS = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
] as const;

async function seed(): Promise<void> {
  if (process.env.DB_NAME === "sweety_test") {
    throw new Error("Refusing to seed the test database.");
  }

  const passwordHash = await bcrypt.hash(
    DEMO_USER.password,
    12
  );

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query<{ id: string }>(
      `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        ON CONFLICT (email)
        DO UPDATE SET
          name = EXCLUDED.name,
          password_hash = EXCLUDED.password_hash,
          updated_at = CURRENT_TIMESTAMP
        RETURNING id
      `,
      [
        DEMO_USER.name,
        DEMO_USER.email,
        passwordHash,
      ]
    );

    const userId = userResult.rows[0].id;

    for (const day of READING_HISTORY) {
      for (let index = 0; index < SLOTS.length; index++) {
        await client.query(
          `
            INSERT INTO readings (
              user_id,
              reading_date,
              slot,
              value
            )
            VALUES (
              $1,
              CURRENT_DATE - $2::integer,
              $3,
              $4
            )
            ON CONFLICT (user_id, reading_date, slot)
            DO UPDATE SET
              value = EXCLUDED.value,
              updated_at = CURRENT_TIMESTAMP
          `,
          [
            userId,
            day.daysAgo,
            SLOTS[index],
            day.values[index],
          ]
        );
      }
    }

    await client.query("COMMIT");

    console.log("Database seeding completed.");
    console.log(`Demo email: ${DEMO_USER.email}`);
    console.log(`Demo password: ${DEMO_USER.password}`);
    console.log("Created or updated 28 glucose readings.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .catch((error: unknown) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
