
import type { RequestHandler } from "express";
import { ObjectId } from "mongodb";
import { mongoDb } from "../config/database.js";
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
import { createActivity } from "../services/activity.service.js";

interface AuthenticatedUser {
  id: string;
  role?: string;
}

const getUser = (res: Parameters<RequestHandler>[1]) =>
  res.locals.user as AuthenticatedUser;

const getIssueId = (value: string | string[] | undefined): string => {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

const getDeveloperName = async (developerId: string | null) => {
  if (!developerId) return "Unassigned";

  if (!ObjectId.isValid(developerId)) return "Unknown developer";

  const developer = await mongoDb.collection("user").findOne(
    { _id: new ObjectId(developerId) },
    { projection: { name: 1 } }
  );

  return typeof developer?.name === "string"
    ? developer.name
    : "Unknown developer";
};

const formatStatus = (status: string) =>
  status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatPriority = (priority: string) =>
  priority.charAt(0).toUpperCase() + priority.slice(1);

export const createIssueHandler: RequestHandler = async (req, res, next) => {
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

    await createActivity({
      issueId: new ObjectId(issue._id!.toString()),
      actorId: user.id,
      action: "issue_created",
      details: `Created issue "${issue.title}".`,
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

export const getIssuesHandler: RequestHandler = async (_req, res, next) => {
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

export const getIssueHandler: RequestHandler = async (req, res, next) => {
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

export const updateIssueHandler: RequestHandler = async (req, res, next) => {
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
      (user.role === "developer" && existingIssue.assignedToId === user.id);

    if (!canUpdate) {
      res.status(403).json({
        success: false,
        message: "You cannot update this issue.",
      });
      return;
    }

    if (user.role !== "admin" && parsed.data.assignedToId !== undefined) {
      res.status(403).json({
        success: false,
        message: "Only admins can assign issues.",
      });
      return;
    }

    if (
      parsed.data.assignedToId !== undefined &&
      parsed.data.assignedToId !== null
    ) {
      if (!ObjectId.isValid(parsed.data.assignedToId)) {
        res.status(400).json({
          success: false,
          message: "Invalid developer ID.",
        });
        return;
      }

      const developer = await mongoDb.collection("user").findOne({
        _id: new ObjectId(parsed.data.assignedToId),
        role: "developer",
      });

      if (!developer) {
        res.status(400).json({
          success: false,
          message: "Selected user is not a valid developer.",
        });
        return;
      }
    }

    const issue = await updateIssue(issueId, parsed.data);

    if (!issue) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    const activityIssueId = new ObjectId(issueId);

    if (
      parsed.data.status !== undefined &&
      parsed.data.status !== existingIssue.status
    ) {
      await createActivity({
        issueId: activityIssueId,
        actorId: user.id,
        action: "status_changed",
        details: `Changed status from "${formatStatus(existingIssue.status)}" to "${formatStatus(parsed.data.status)}".`,
      });
    }

    if (
      parsed.data.priority !== undefined &&
      parsed.data.priority !== existingIssue.priority
    ) {
      await createActivity({
        issueId: activityIssueId,
        actorId: user.id,
        action: "priority_changed",
        details: `Changed priority from "${formatPriority(existingIssue.priority)}" to "${formatPriority(parsed.data.priority)}".`,
      });
    }

    if (
      parsed.data.assignedToId !== undefined &&
      parsed.data.assignedToId !== existingIssue.assignedToId
    ) {
      const previousAssignee = await getDeveloperName(
        existingIssue.assignedToId
      );

      const newAssignee = await getDeveloperName(
        parsed.data.assignedToId
      );

      await createActivity({
        issueId: activityIssueId,
        actorId: user.id,
        action: "assignment_changed",
        details: `Changed assignment from "${previousAssignee}" to "${newAssignee}".`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Issue updated successfully.",
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIssueHandler: RequestHandler = async (req, res, next) => {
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
