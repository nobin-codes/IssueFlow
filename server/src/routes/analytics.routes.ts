
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";
import { getAdminAnalyticsHandler } from "../controllers/analytics.controller.js";

const router = Router();

router.use(requireAuth);
router.use(requireRole("admin"));

router.get("/", getAdminAnalyticsHandler);

export default router;
