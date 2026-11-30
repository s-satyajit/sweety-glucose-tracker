import { Router } from "express";

import {
  daily,
  monthToDate,
  monthly,
} from "../controllers/report.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { verifyOrigin } from "../middleware/origin.middleware.js";

const router = Router();

router.use(verifyOrigin);
router.use(authenticate);

router.get("/daily", daily);
router.get("/month-to-date", monthToDate);
router.get("/monthly", monthly);

export default router;