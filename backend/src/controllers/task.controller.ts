import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import * as taskService from "../services/task.service";
import { asyncHandler } from "../utils/async-handler";

export const createTaskHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const task = await taskService.createTaskForUser(req.user!, req.body);
    res.status(201).json({ task });
  },
);

export const listTasksHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const result = await taskService.listTasks(req.user!, req.validatedQuery!);
    res.status(200).json(result);
  },
);

export const getTaskHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const taskId = req.validatedParams?.id ?? String(req.params.id);
    const task = await taskService.getTaskById(req.user!, taskId);
    res.status(200).json({ task });
  },
);

export const updateTaskHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const taskId = req.validatedParams?.id ?? String(req.params.id);
    const task = await taskService.updateTaskById(
      req.user!,
      taskId,
      req.body,
    );
    res.status(200).json({ task });
  },
);

export const deleteTaskHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const taskId = req.validatedParams?.id ?? String(req.params.id);
    await taskService.deleteTaskById(req.user!, taskId);
    res.status(204).send();
  },
);
