import { beforeEach, describe, expect, it, vi } from "vitest";
import * as activityRepository from "../../src/repositories/activity.repository";
import * as taskRepository from "../../src/repositories/task.repository";
import * as eventBus from "../../src/events/task-event-bus";
import { createAppError } from "../../src/middleware/error.middleware";
import * as taskService from "../../src/services/task.service";
import {
  TaskPriority,
  TaskStatus,
  UserRole,
} from "../../src/types";

const baseTask = {
  id: "task-1",
  userId: "user-1",
  title: "Sample",
  description: null,
  status: TaskStatus.Todo,
  priority: TaskPriority.Medium,
  dueDate: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

vi.mock("../../src/repositories/task.repository");
vi.mock("../../src/repositories/activity.repository");
vi.mock("../../src/events/task-event-bus");

describe("task.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("prevents non-owners from reading a task", async () => {
    vi.mocked(taskRepository.findTaskById).mockResolvedValue({
      ...baseTask,
      userId: "another-user",
    });

    await expect(
      taskService.getTaskById(
        { userId: "user-1", email: "user@example.com", role: UserRole.User },
        "task-1",
      ),
    ).rejects.toEqual(createAppError("Forbidden", 403));
  });

  it("allows admins to read any task", async () => {
    vi.mocked(taskRepository.findTaskById).mockResolvedValue(baseTask);

    const task = await taskService.getTaskById(
      { userId: "admin-1", email: "admin@example.com", role: UserRole.Admin },
      "task-1",
    );

    expect(task).toEqual(baseTask);
  });

  it("publishes an event when a task is created", async () => {
    vi.mocked(taskRepository.createTask).mockResolvedValue(baseTask);
    vi.mocked(activityRepository.createActivity).mockResolvedValue({
      id: "activity-1",
      taskId: baseTask.id,
      userId: "user-1",
      action: "created",
      changes: null,
      createdAt: new Date(),
    });

    const task = await taskService.createTaskForUser(
      { userId: "user-1", email: "user@example.com", role: UserRole.User },
      {
        title: "Sample",
        status: TaskStatus.Todo,
        priority: TaskPriority.Medium,
      },
    );

    expect(task).toEqual(baseTask);
    expect(eventBus.publishTaskEvent).toHaveBeenCalledWith({
      type: "task:created",
      taskId: baseTask.id,
      userId: "user-1",
      task: baseTask,
    });
  });
});
