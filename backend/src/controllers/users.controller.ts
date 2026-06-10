import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import * as usersService from "../services/users.service";
import { asyncHandler } from "../utils/async-handler";

export const listUsersHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const users = await usersService.listUsers(req.user!);
    res.status(200).json({ users });
  },
);
