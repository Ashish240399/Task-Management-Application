import { TaskListQuery } from "./index";

declare global {
  namespace Express {
    interface Request {
      validatedQuery?: TaskListQuery;
      validatedParams?: { id: string };
    }
  }
}

export {};
