
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";
import {
  getDevelopersHandler,
  getCustomersHandler,
  promoteDeveloperHandler,
  getUserProfileHandler,
} from "../controllers/user.controller.js";

const router = Router();

router.use(requireAuth);

// Developer management: admin only
router.get("/developers", requireRole("admin"), getDevelopersHandler);
router.get("/customers", requireRole("admin"), getCustomersHandler);
router.get("/:userId", getUserProfileHandler);

router.patch(
  "/:userId/promote-developer",
  requireRole("admin"),
  promoteDeveloperHandler,
);

export default router;
