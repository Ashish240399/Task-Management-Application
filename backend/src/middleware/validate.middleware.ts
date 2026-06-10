import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";

type ValidationTarget = "body" | "query" | "params";

export const validate =
  (schema: ZodSchema, target: ValidationTarget = "body") =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[target]);

    if (!parsed.success) {
      next(parsed.error);
      return;
    }

    // Express 5: req.query and req.params are read-only getters
    if (target === "body") {
      req.body = parsed.data;
    } else if (target === "query") {
      req.validatedQuery = parsed.data;
    } else {
      req.validatedParams = parsed.data;
    }

    next();
  };
