import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import * as activityService from "../services/activity.service";
import { asyncHandler } from "../utils/async-handler";

export const getTaskActivityHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const taskId = req.validatedParams?.id ?? String(req.params.id);
    const activity = await activityService.getTaskActivity(req.user!, taskId);
    res.status(200).json({ activity });
  },
);

export const getUserActivityHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const activity = await activityService.getUserActivity(req.user!, limit);
    res.status(200).json({ activity });
  },
);
