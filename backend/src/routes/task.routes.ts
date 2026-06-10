import { Router } from "express";
import { getTaskActivityHandler } from "../controllers/activity.controller";
import {
  createTaskHandler,
  deleteTaskHandler,
  getTaskHandler,
  listTasksHandler,
  updateTaskHandler,
} from "../controllers/task.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createTaskSchema,
  taskIdParamSchema,
  taskListQuerySchema,
  updateTaskSchema,
} from "../validators/task.validator";

const router = Router();

router.use(authenticate);

router.post("/", validate(createTaskSchema), createTaskHandler);
router.get("/", validate(taskListQuerySchema, "query"), listTasksHandler);
router.get(
  "/:id/activity",
  validate(taskIdParamSchema, "params"),
  getTaskActivityHandler,
);
router.get("/:id", validate(taskIdParamSchema, "params"), getTaskHandler);
router.patch(
  "/:id",
  validate(taskIdParamSchema, "params"),
  validate(updateTaskSchema),
  updateTaskHandler,
);
router.delete(
  "/:id",
  validate(taskIdParamSchema, "params"),
  deleteTaskHandler,
);

export default router;
