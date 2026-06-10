import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import * as authService from "../services/auth.service";
import { asyncHandler } from "../utils/async-handler";

export const signupHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const result = await authService.signup(req.body);
    res.status(201).json(result);
  },
);

export const loginHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  },
);

export const meHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const user = await authService.getProfile(req.user!.userId);
    res.status(200).json({ user });
  },
);
