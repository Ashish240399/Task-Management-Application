import { Router } from "express";
import {
  loginHandler,
  meHandler,
  signupHandler,
} from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { loginSchema, signupSchema } from "../validators/auth.validator";

const router = Router();

router.post("/signup", validate(signupSchema), signupHandler);
router.post("/login", validate(loginSchema), loginHandler);
router.get("/me", authenticate, meHandler);

export default router;
