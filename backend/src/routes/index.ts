import { Router } from "express";
import activityRoutes from "./activity.routes";
import authRoutes from "./auth.routes";
import eventsRoutes from "./events.routes";
import healthRoutes from "./health.routes";
import taskRoutes from "./task.routes";
import usersRoutes from "./users.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/tasks", taskRoutes);
router.use("/activity", activityRoutes);
router.use("/events", eventsRoutes);

export default router;
