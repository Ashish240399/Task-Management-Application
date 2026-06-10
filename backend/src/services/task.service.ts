import { publishTaskEvent } from "../events/task-event-bus";
import { createAppError } from "../middleware/error.middleware";
import { createActivity } from "../repositories/activity.repository";
import {
  createTask,
  deleteTask as deleteTaskRecord,
  findAllTasks,
  findTaskById,
  updateTask as updateTaskRecord,
  UpdateTaskInput,
} from "../repositories/task.repository";
import {
  assertResourceAccess,
  getTaskScopeUserId,
} from "../utils/admin";
import {
  AuthContext,
  PaginatedResult,
  Task,
  TaskListQuery,
} from "../types";

export type CreateTaskDto = {
  title: string;
  description?: string | null;
  status: Task["status"];
  priority: Task["priority"];
  dueDate?: Date | null;
};

export const createTaskForUser = async (
  auth: AuthContext,
  input: CreateTaskDto,
): Promise<Task> => {
  const task = await createTask({
    ...input,
    userId: auth.userId,
  });

  await createActivity({
    taskId: task.id,
    userId: auth.userId,
    action: "created",
    changes: {
      title: task.title,
      status: task.status,
      priority: task.priority,
    },
  });

  publishTaskEvent({
    type: "task:created",
    taskId: task.id,
    userId: auth.userId,
    task,
  });

  return task;
};

export const getTaskById = async (
  auth: AuthContext,
  taskId: string,
): Promise<Task> => {
  const task = await findTaskById(taskId);

  if (!task) {
    throw createAppError("Task not found", 404);
  }

  assertResourceAccess(auth, task.userId);
  return task;
};

export const listTasks = async (
  auth: AuthContext,
  query: TaskListQuery,
): Promise<PaginatedResult<Task>> => {
  return findAllTasks(query, getTaskScopeUserId(auth, query.userId));
};

export const updateTaskById = async (
  auth: AuthContext,
  taskId: string,
  input: UpdateTaskInput,
): Promise<Task> => {
  const existing = await findTaskById(taskId);

  if (!existing) {
    throw createAppError("Task not found", 404);
  }

  assertResourceAccess(auth, existing.userId);

  const updated = await updateTaskRecord(taskId, input);

  if (!updated) {
    throw createAppError("Task not found", 404);
  }

  await createActivity({
    taskId,
    userId: auth.userId,
    action: "updated",
    changes: input as Record<string, unknown>,
  });

  publishTaskEvent({
    type: "task:updated",
    taskId,
    userId: existing.userId,
    task: updated,
  });

  return updated;
};

export const deleteTaskById = async (
  auth: AuthContext,
  taskId: string,
): Promise<void> => {
  const existing = await findTaskById(taskId);

  if (!existing) {
    throw createAppError("Task not found", 404);
  }

  assertResourceAccess(auth, existing.userId);

  const deleted = await deleteTaskRecord(taskId);

  if (!deleted) {
    throw createAppError("Task not found", 404);
  }

  await createActivity({
    taskId,
    userId: auth.userId,
    action: "deleted",
    changes: { title: existing.title },
  });

  publishTaskEvent({
    type: "task:deleted",
    taskId,
    userId: existing.userId,
  });
};
