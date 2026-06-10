import { Router } from "express";
import { listUsersHandler } from "../controllers/users.controller";
import { adminOnly } from "../middleware/admin.middleware";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate, adminOnly);
router.get("/", listUsersHandler);

export default router;
