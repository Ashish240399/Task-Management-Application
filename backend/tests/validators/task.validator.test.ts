import { describe, expect, it } from "vitest";
import {
  createTaskSchema,
  taskListQuerySchema,
  updateTaskSchema,
} from "../../src/validators/task.validator";
import { TaskPriority, TaskStatus } from "../../src/types";

describe("createTaskSchema", () => {
  it("accepts valid task input", () => {
    const result = createTaskSchema.safeParse({
      title: "Write tests",
      description: "Unit tests for validators",
      status: TaskStatus.Todo,
      priority: TaskPriority.High,
      dueDate: "2026-12-31",
    });

    expect(result.success).toBe(true);
  });

  it("rejects empty title", () => {
    const result = createTaskSchema.safeParse({
      title: "   ",
    });

    expect(result.success).toBe(false);
  });
});

describe("updateTaskSchema", () => {
  it("rejects empty update payload", () => {
    const result = updateTaskSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("accepts partial updates", () => {
    const result = updateTaskSchema.safeParse({
      status: TaskStatus.Completed,
    });

    expect(result.success).toBe(true);
  });
});

describe("taskListQuerySchema", () => {
  it("applies defaults for pagination and sorting", () => {
    const result = taskListQuerySchema.parse({});

    expect(result).toEqual({
      sortBy: "created_at",
      sortOrder: "desc",
      page: 1,
      limit: 10,
    });
  });

  it("parses filter, search, and sort together", () => {
    const result = taskListQuerySchema.parse({
      status: TaskStatus.InProgress,
      search: "deploy",
      sortBy: "due_date",
      sortOrder: "asc",
      page: "2",
      limit: "20",
    });

    expect(result).toMatchObject({
      status: TaskStatus.InProgress,
      search: "deploy",
      sortBy: "due_date",
      sortOrder: "asc",
      page: 2,
      limit: 20,
    });
  });
});
