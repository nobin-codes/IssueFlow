
import type { RequestHandler } from "express";
import {
  createIssueSchema,
  updateIssueSchema,
} from "../validators/issue.validator.js";
import {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
} from "../services/issue.service.js";

interface AuthenticatedUser {
  id: string;
  role?: string;
}

const getUser = (res: Parameters<RequestHandler>[1]) =>
  res.locals.user as AuthenticatedUser;

const getIssueId = (
  value: string | string[] | undefined
): string => {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
};

export const createIssueHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const parsed = createIssueSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid issue data.",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const user = getUser(res);

    const issue = await createIssue({
      ...parsed.data,
      status: "open",
      reporterId: user.id,
      assignedToId: null,
    });

    res.status(201).json({
      success: true,
      message: "Issue created successfully.",
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const getIssuesHandler: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const user = getUser(res);

    const filter =
      user.role === "admin"
        ? {}
        : user.role === "developer"
          ? { assignedToId: user.id }
          : { reporterId: user.id };

    const issues = await getIssues(filter);

    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues,
    });
  } catch (error) {
    next(error);
  }
};

export const getIssueHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const issueId = getIssueId(req.params.id);
    const issue = await getIssueById(issueId);

    if (!issue) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    const user = getUser(res);

    const canView =
      user.role === "admin" ||
      issue.reporterId === user.id ||
      (user.role === "developer" && issue.assignedToId === user.id);

    if (!canView) {
      res.status(403).json({
        success: false,
        message: "You cannot access this issue.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const updateIssueHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const parsed = updateIssueSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid update data.",
        errors: parsed.error.flatten(),
      });
      return;
    }

    const issueId = getIssueId(req.params.id);
    const user = getUser(res);
    const existingIssue = await getIssueById(issueId);

    if (!existingIssue) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    const canUpdate =
      user.role === "admin" ||
      (user.role === "developer" &&
        existingIssue.assignedToId === user.id);

    if (!canUpdate) {
      res.status(403).json({
        success: false,
        message: "You cannot update this issue.",
      });
      return;
    }

    if (
      user.role !== "admin" &&
      parsed.data.assignedToId !== undefined
    ) {
      res.status(403).json({
        success: false,
        message: "Only admins can assign issues.",
      });
      return;
    }

    const issue = await updateIssue(issueId, parsed.data);

    res.status(200).json({
      success: true,
      message: "Issue updated successfully.",
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIssueHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const user = getUser(res);

    if (user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Only admins can delete issues.",
      });
      return;
    }

    const issueId = getIssueId(req.params.id);
    const deleted = await deleteIssue(issueId);

    if (!deleted) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Issue deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
