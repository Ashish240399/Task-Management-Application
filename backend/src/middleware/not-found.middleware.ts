import { NextFunction, Request, Response } from "express";
import { createAppError } from "./error.middleware";

export const notFoundHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(createAppError("Route not found", 404));
};
