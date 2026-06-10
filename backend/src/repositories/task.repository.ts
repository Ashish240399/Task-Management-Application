import { pool } from "../config/db";
import { PaginatedResult, Task, TaskListQuery } from "../types";
import { mapTaskRow } from "../utils/mappers";

export type CreateTaskInput = {
  userId: string;
  title: string;
  description?: string | null;
  status: Task["status"];
  priority: Task["priority"];
  dueDate?: Date | null;
};

export type UpdateTaskInput = Partial<{
  title: string;
  description: string | null;
  status: Task["status"];
  priority: Task["priority"];
  dueDate: Date | null;
}>;

const PRIORITY_ORDER =
  "CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END";

export const createTask = async (input: CreateTaskInput): Promise<Task> => {
  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, user_id, title, description, status, priority, due_date, created_at, updated_at`,
    [
      input.userId,
      input.title,
      input.description ?? null,
      input.status,
      input.priority,
      input.dueDate ?? null,
    ],
  );

  return mapTaskRow(result.rows[0]);
};

export const findTaskById = async (id: string): Promise<Task | null> => {
  const result = await pool.query(
    `SELECT id, user_id, title, description, status, priority, due_date, created_at, updated_at
     FROM tasks WHERE id = $1`,
    [id],
  );

  return result.rows[0] ? mapTaskRow(result.rows[0]) : null;
};

export const findAllTasks = async (
  query: TaskListQuery,
  scopeUserId?: string,
): Promise<PaginatedResult<Task>> => {
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (scopeUserId) {
    conditions.push(`user_id = $${paramIndex++}`);
    values.push(scopeUserId);
  }

  if (query.status) {
    conditions.push(`status = $${paramIndex++}`);
    values.push(query.status);
  }

  if (query.search) {
    conditions.push(`title ILIKE $${paramIndex++}`);
    values.push(`%${query.search}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sortColumn =
    query.sortBy === "due_date"
      ? "due_date"
      : query.sortBy === "priority"
        ? PRIORITY_ORDER
        : "created_at";

  const sortOrder = query.sortOrder === "asc" ? "ASC" : "DESC";
  const orderClause = `ORDER BY ${sortColumn} ${sortOrder} NULLS LAST`;

  const offset = (query.page - 1) * query.limit;

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM tasks ${whereClause}`,
    values,
  );

  const total = countResult.rows[0].total as number;

  const dataResult = await pool.query(
    `SELECT id, user_id, title, description, status, priority, due_date, created_at, updated_at
     FROM tasks ${whereClause}
     ${orderClause}
     LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
    [...values, query.limit, offset],
  );

  return {
    data: dataResult.rows.map(mapTaskRow),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
};

export const updateTask = async (
  id: string,
  input: UpdateTaskInput,
): Promise<Task | null> => {
  const fields: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  const fieldMap: Record<string, unknown> = {
    title: input.title,
    description: input.description,
    status: input.status,
    priority: input.priority,
    due_date: input.dueDate,
  };

  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      fields.push(`${column} = $${paramIndex++}`);
      values.push(value);
    }
  }

  if (fields.length === 0) {
    return findTaskById(id);
  }

  fields.push(`updated_at = NOW()`);
  values.push(id);

  const result = await pool.query(
    `UPDATE tasks SET ${fields.join(", ")}
     WHERE id = $${paramIndex}
     RETURNING id, user_id, title, description, status, priority, due_date, created_at, updated_at`,
    values,
  );

  return result.rows[0] ? mapTaskRow(result.rows[0]) : null;
};

export const deleteTask = async (id: string): Promise<boolean> => {
  const result = await pool.query(`DELETE FROM tasks WHERE id = $1`, [id]);

  return (result.rowCount ?? 0) > 0;
};
