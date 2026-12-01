import { pool } from "../config/database.js";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  created_at: Date;
}

export interface UserWithPassword extends UserRow {
  password_hash: string;
}

export async function findUserByEmail(
  email: string
): Promise<UserWithPassword | null> {
  const result = await pool.query<UserWithPassword>(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] || null;
}

export async function findUserById(
  id: string
): Promise<UserRow | null> {
  const result = await pool.query<UserRow>(
    `SELECT id, name, email, created_at
     FROM users
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function createUser({
  name,
  email,
  passwordHash,
}: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<UserRow> {
  const result = await pool.query<UserRow>(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email, passwordHash]
  );

  return result.rows[0];
}
