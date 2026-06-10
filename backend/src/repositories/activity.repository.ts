import { pool } from "../config/db";
import { ActivityLog } from "../types";
import { mapActivityRow } from "../utils/mappers";

export type CreateActivityInput = {
  taskId: string;
  userId: string;
  action: string;
  changes?: Record<string, unknown> | null;
};

export const createActivity = async (
  input: CreateActivityInput,
): Promise<ActivityLog> => {
  const result = await pool.query(
    `INSERT INTO activity_logs (task_id, user_id, action, changes)
     VALUES ($1, $2, $3, $4)
     RETURNING id, task_id, user_id, action, changes, created_at`,
    [
      input.taskId,
      input.userId,
      input.action,
      input.changes ? JSON.stringify(input.changes) : null,
    ],
  );

  return mapActivityRow(result.rows[0]);
};

export const findActivityByTaskId = async (
  taskId: string,
): Promise<ActivityLog[]> => {
  const result = await pool.query(
    `SELECT id, task_id, user_id, action, changes, created_at
     FROM activity_logs
     WHERE task_id = $1
     ORDER BY created_at DESC`,
    [taskId],
  );

  return result.rows.map(mapActivityRow);
};

export const findActivityByUserId = async (
  userId: string,
  limit = 50,
): Promise<ActivityLog[]> => {
  const result = await pool.query(
    `SELECT id, task_id, user_id, action, changes, created_at
     FROM activity_logs
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT $2`,
    [userId, limit],
  );

  return result.rows.map(mapActivityRow);
};

export const findAllActivity = async (
  limit = 50,
): Promise<ActivityLog[]> => {
  const result = await pool.query(
    `SELECT id, task_id, user_id, action, changes, created_at
     FROM activity_logs
     ORDER BY created_at DESC
     LIMIT $1`,
    [limit],
  );

  return result.rows.map(mapActivityRow);
};
