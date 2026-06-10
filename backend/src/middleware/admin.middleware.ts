import { NextFunction, Response } from "express";
import { AuthRequest } from "./auth.middleware";
import { isAdmin } from "../utils/admin";

/** Route middleware — use after `authenticate` on admin-only endpoints. */
export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!isAdmin(req.user)) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }

  next();
};
