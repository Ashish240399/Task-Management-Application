import {
  ActivityLog,
  PublicUser,
  Task,
  TaskPriority,
  TaskStatus,
  User,
  UserRole,
} from "../types";

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
};

type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: Date | null;
  created_at: Date;
  updated_at: Date;
};

type ActivityRow = {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  changes: Record<string, unknown> | null;
  created_at: Date;
};

export const mapUserRow = (row: UserRow): User => ({
  id: row.id,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const mapPublicUser = (row: UserRow): PublicUser => ({
  id: row.id,
  email: row.email,
  role: row.role,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const mapTaskRow = (row: TaskRow): Task => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  description: row.description,
  status: row.status,
  priority: row.priority,
  dueDate: row.due_date,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const mapActivityRow = (row: ActivityRow): ActivityLog => ({
  id: row.id,
  taskId: row.task_id,
  userId: row.user_id,
  action: row.action,
  changes: row.changes,
  createdAt: row.created_at,
});
