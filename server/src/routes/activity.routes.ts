
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  getIssueActivitiesHandler,
} from "../controllers/activity.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/issues/:issueId", getIssueActivitiesHandler);

export default router;
