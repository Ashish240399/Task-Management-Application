import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export type AppError = Error & {
  statusCode: number;
};

export const createAppError = (
  message: string,
  statusCode = 500,
): AppError => {
  const error = new Error(message) as AppError;
  error.statusCode = statusCode;
  return error;
};

export const isAppError = (err: unknown): err is AppError => {
  return (
    err instanceof Error &&
    "statusCode" in err &&
    typeof (err as AppError).statusCode === "number"
  );
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: "Validation error",
      errors: err.flatten().fieldErrors,
    });
    return;
  }

  if (isAppError(err)) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};
