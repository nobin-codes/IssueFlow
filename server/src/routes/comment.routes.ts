
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  createCommentHandler,
  getCommentsHandler,
  updateCommentHandler,
  deleteCommentHandler,
} from "../controllers/comment.controller.js";

const router = Router();

router.use(requireAuth);

// Issue comments
router.get("/issues/:issueId", getCommentsHandler);
router.post("/issues/:issueId", createCommentHandler);

// Individual comment actions
router.patch("/:commentId", updateCommentHandler);
router.delete("/:commentId", deleteCommentHandler);

export default router;
