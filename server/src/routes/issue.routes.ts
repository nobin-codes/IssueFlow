
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  createIssueHandler,
  getIssuesHandler,
  getIssueHandler,
  updateIssueHandler,
  deleteIssueHandler,
} from "../controllers/issue.controller.js";

const router = Router();

// All issue routes require authentication.
router.use(requireAuth);

// Create an issue.
router.post("/", createIssueHandler);

// Get all accessible issues.
router.get("/", getIssuesHandler);

// Get a single issue.
router.get("/:id", getIssueHandler);

// Update an issue.
router.patch("/:id", updateIssueHandler);

// Delete an issue.
router.delete("/:id", deleteIssueHandler);

export default router;
