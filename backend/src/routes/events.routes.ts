import { Router } from "express";
import { streamEventsHandler } from "../controllers/events.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/", authenticate, streamEventsHandler);

export default router;
