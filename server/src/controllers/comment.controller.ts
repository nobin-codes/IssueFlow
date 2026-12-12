
import type { RequestHandler } from "express";
import { ObjectId } from "mongodb";
import {
  createCommentSchema,
  updateCommentSchema,
} from "../validators/comment.validator.js";
import {
  createComment,
  getCommentsByIssue,
  getCommentById,
  updateComment,
  deleteComment,
} from "../services/comment.service.js";
import { getIssueById } from "../services/issue.service.js";
import { createActivity } from "../services/activity.service.js";

interface AuthenticatedUser {
  id: string;
  role?: string;
}

const getUser = (res: Parameters<RequestHandler>[1]) =>
  res.locals.user as AuthenticatedUser;

const getId = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? value[0] ?? "" : value ?? "";

const canAccessIssue = (
  issue: NonNullable<Awaited<ReturnType<typeof getIssueById>>>,
  user: AuthenticatedUser
): boolean =>
  user.role === "admin" ||
  issue.reporterId === user.id ||
  (user.role === "developer" && issue.assignedToId === user.id);

export const createCommentHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const parsed = createCommentSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid comment.",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const issueId = getId(req.params.issueId);

    if (!ObjectId.isValid(issueId)) {
      res.status(400).json({
        success: false,
        message: "Invalid issue ID.",
      });
      return;
    }

    const issue = await getIssueById(issueId);
    const user = getUser(res);

    if (!issue) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    if (!canAccessIssue(issue, user)) {
      res.status(403).json({
        success: false,
        message: "You cannot comment on this issue.",
      });
      return;
    }

    const comment = await createComment({
      issueId: new ObjectId(issueId),
      authorId: user.id,
      content: parsed.data.content,
    });

    await createActivity({
      issueId: new ObjectId(issueId),
      actorId: user.id,
      action: "comment_added",
      details: "Added a comment.",
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

export const getCommentsHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const issueId = getId(req.params.issueId);

    if (!ObjectId.isValid(issueId)) {
      res.status(400).json({
        success: false,
        message: "Invalid issue ID.",
      });
      return;
    }

    const issue = await getIssueById(issueId);
    const user = getUser(res);

    if (!issue) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    if (!canAccessIssue(issue, user)) {
      res.status(403).json({
        success: false,
        message: "You cannot view these comments.",
      });
      return;
    }

    const comments = await getCommentsByIssue(issueId);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCommentHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const parsed = updateCommentSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid comment.",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const commentId = getId(req.params.commentId);

    if (!ObjectId.isValid(commentId)) {
      res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
      return;
    }

    const comment = await getCommentById(commentId);

    if (!comment) {
      res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
      return;
    }

    const user = getUser(res);
    const issue = await getIssueById(comment.issueId.toString());

    if (!issue || !canAccessIssue(issue, user)) {
      res.status(403).json({
        success: false,
        message: "You cannot access this comment.",
      });
      return;
    }

    if (comment.authorId !== user.id && user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "You can only edit your own comments.",
      });
      return;
    }

    const updated = await updateComment(
      commentId,
      parsed.data.content
    );

    if (!updated) {
      res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
      return;
    }

    await createActivity({
      issueId: comment.issueId,
      actorId: user.id,
      action: "comment_updated",
      details: "Updated a comment.",
    });

    res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCommentHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const commentId = getId(req.params.commentId);

    if (!ObjectId.isValid(commentId)) {
      res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
      return;
    }

    const comment = await getCommentById(commentId);

    if (!comment) {
      res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
      return;
    }

    const user = getUser(res);
    const issue = await getIssueById(comment.issueId.toString());

    if (!issue || !canAccessIssue(issue, user)) {
      res.status(403).json({
        success: false,
        message: "You cannot access this comment.",
      });
      return;
    }

    if (comment.authorId !== user.id && user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "You can only delete your own comments.",
      });
      return;
    }

    const deleted = await deleteComment(commentId);

    if (!deleted) {
      res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
      return;
    }

    await createActivity({
      issueId: comment.issueId,
      actorId: user.id,
      action: "comment_deleted",
      details: "Deleted a comment.",
    });

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
