import { Router } from "express";

import {
  create,
  list,
  getOne,
  update,
  remove,
} from "../controllers/reading.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { verifyOrigin } from "../middleware/origin.middleware.js";

const router = Router();

router.use(verifyOrigin);
router.use(authenticate);

router.post("/", create);
router.get("/", list);
router.get("/:id", getOne);
router.patch("/:id", update);
router.delete("/:id", remove);

export default router;
