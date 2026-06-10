import { z } from "zod";
import { TaskPriority, TaskStatus } from "../types";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),
  description: z.string().trim().max(5000).optional().nullable(),
  status: z.nativeEnum(TaskStatus).optional().default(TaskStatus.Todo),
  priority: z.nativeEnum(TaskPriority).optional().default(TaskPriority.Medium),
  dueDate: z.coerce.date().optional().nullable(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().max(5000).optional().nullable(),
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(TaskPriority).optional(),
    dueDate: z.coerce.date().optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const taskListQuerySchema = z.object({
  status: z.nativeEnum(TaskStatus).optional(),
  search: z.string().trim().optional(),
  userId: z.string().uuid("Invalid user id").optional(),
  sortBy: z
    .enum(["due_date", "priority", "created_at"])
    .optional()
    .default("created_at"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const taskIdParamSchema = z.object({
  id: z.string().uuid("Invalid task id"),
});
