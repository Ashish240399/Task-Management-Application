export enum UserRole {
  User = "user",
  Admin = "admin",
}

export enum TaskStatus {
  Todo = "todo",
  InProgress = "in_progress",
  Completed = "completed",
}

export enum TaskPriority {
  Low = "low",
  Medium = "medium",
  High = "high",
}

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicUser = {
  id: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ActivityLog = {
  id: string;
  taskId: string;
  userId: string;
  action: string;
  changes: Record<string, unknown> | null;
  createdAt: Date;
};

export type PaginatedResult<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type TaskListQuery = {
  status?: TaskStatus;
  search?: string;
  userId?: string;
  sortBy: "due_date" | "priority" | "created_at";
  sortOrder: "asc" | "desc";
  page: number;
  limit: number;
};

export type AuthContext = {
  userId: string;
  email: string;
  role: UserRole;
};

export type TaskEventType =
  | "task:created"
  | "task:updated"
  | "task:deleted";

export type TaskEventPayload = {
  type: TaskEventType;
  taskId: string;
  userId: string;
  task?: Task;
};
