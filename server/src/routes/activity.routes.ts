
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";
import {
  getIssueActivitiesHandler,
  getAllActivitiesHandler,
} from "../controllers/activity.controller.js";

const router = Router();

router.use(requireAuth);

// Admin: View all platform activities
router.get(
  "/",
  requireRole("admin"),
  getAllActivitiesHandler,
);

// Authenticated users: View accessible issue activity
router.get("/issues/:issueId", getIssueActivitiesHandler);

export default router;
