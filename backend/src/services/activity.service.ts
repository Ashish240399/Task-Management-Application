import { createAppError } from "../middleware/error.middleware";
import {
  findActivityByTaskId,
  findActivityByUserId,
  findAllActivity,
} from "../repositories/activity.repository";
import { findTaskById } from "../repositories/task.repository";
import { ActivityLog, AuthContext } from "../types";
import { assertResourceAccess, isAdmin } from "../utils/admin";

export const getTaskActivity = async (
  auth: AuthContext,
  taskId: string,
): Promise<ActivityLog[]> => {
  const task = await findTaskById(taskId);

  if (!task) {
    throw createAppError("Task not found", 404);
  }

  assertResourceAccess(auth, task.userId);

  return findActivityByTaskId(taskId);
};

export const getUserActivity = async (
  auth: AuthContext,
  limit = 50,
): Promise<ActivityLog[]> => {
  if (isAdmin(auth)) {
    return findAllActivity(limit);
  }

  return findActivityByUserId(auth.userId, limit);
};
