import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  register,
  login,
  me,
  logout,
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { verifyOrigin } from "../middleware/origin.middleware.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit:
  process.env.NODE_ENV === "test" ||
  process.env.VITEST === "true"
    ? 1000
    : 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
    code: "RATE_LIMIT_EXCEEDED",
  },
});

router.use(verifyOrigin);

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", authenticate, me);
router.post("/logout", logout);

export default router;
