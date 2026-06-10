import { pool } from "../config/db";
import { PublicUser, User, UserRole } from "../types";
import { mapPublicUser, mapUserRow } from "../utils/mappers";

export type CreateUserInput = {
  email: string;
  passwordHash: string;
  role?: UserRole;
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const result = await pool.query(
    `SELECT id, email, password_hash, role, created_at, updated_at
     FROM users WHERE email = $1`,
    [email.toLowerCase()],
  );

  return result.rows[0] ? mapUserRow(result.rows[0]) : null;
};

export const findUserById = async (id: string): Promise<User | null> => {
  const result = await pool.query(
    `SELECT id, email, password_hash, role, created_at, updated_at
     FROM users WHERE id = $1`,
    [id],
  );

  return result.rows[0] ? mapUserRow(result.rows[0]) : null;
};

export const findAllUsers = async (): Promise<PublicUser[]> => {
  const result = await pool.query(
    `SELECT id, email, role, created_at, updated_at
     FROM users
     ORDER BY created_at ASC`,
  );

  return result.rows.map(mapPublicUser);
};

export const createUser = async (
  input: CreateUserInput,
): Promise<PublicUser> => {
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, $3)
     RETURNING id, email, role, created_at, updated_at`,
    [input.email.toLowerCase(), input.passwordHash, input.role ?? "user"],
  );

  return mapPublicUser(result.rows[0]);
};
