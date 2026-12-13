
import type { RequestHandler } from "express";
import { ObjectId } from "mongodb";
import { getIssueById } from "../services/issue.service.js";
import {
  getActivitiesByIssue,
  getAllActivities,
} from "../services/activity.service.js";

interface AuthenticatedUser {
  id: string;
  role?: string;
}

const getUser = (res: Parameters<RequestHandler>[1]) =>
  res.locals.user as AuthenticatedUser;

const getIssueId = (
  value: string | string[] | undefined
): string => (Array.isArray(value) ? value[0] ?? "" : value ?? "");

export const getIssueActivitiesHandler: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const issueId = getIssueId(req.params.issueId);

    if (!ObjectId.isValid(issueId)) {
      res.status(400).json({
        success: false,
        message: "Invalid issue ID.",
      });
      return;
    }

    const issue = await getIssueById(issueId);

    if (!issue) {
      res.status(404).json({
        success: false,
        message: "Issue not found.",
      });
      return;
    }

    const user = getUser(res);

    const canAccess =
      user.role === "admin" ||
      issue.reporterId === user.id ||
      (user.role === "developer" &&
        issue.assignedToId === user.id);

    if (!canAccess) {
      res.status(403).json({
        success: false,
        message: "You cannot view this activity history.",
      });
      return;
    }

    const activities = await getActivitiesByIssue(issueId);

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllActivitiesHandler: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const activities = await getAllActivities();

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};
