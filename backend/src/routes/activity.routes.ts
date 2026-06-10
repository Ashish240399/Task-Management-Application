import { Router } from "express";
import { getUserActivityHandler } from "../controllers/activity.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);
router.get("/", getUserActivityHandler);

export default router;
