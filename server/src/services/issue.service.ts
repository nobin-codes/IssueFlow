
import { ObjectId } from "mongodb";
import {
  issuesCollection,
  type Issue,
  type IssueStatus,
  type IssuePriority,
} from "../models/issue.model.js";

interface CreateIssueData {
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  reporterId: string;
  assignedToId: string | null;
}

export const createIssue = async (
  data: CreateIssueData
): Promise<Issue> => {
  const now = new Date();

  const issue: Issue = {
    ...data,
    key: `IF-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };

  const result = await issuesCollection.insertOne(issue);

  return {
    ...issue,
    _id: result.insertedId,
  };
};

export const getIssues = async (
  filter: Record<string, unknown> = {}
): Promise<Issue[]> => {
  return issuesCollection
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
};

export const getIssueById = async (
  id: string
): Promise<Issue | null> => {
  if (!ObjectId.isValid(id)) return null;

  return issuesCollection.findOne({
    _id: new ObjectId(id),
  });
};

export const updateIssue = async (
  id: string,
  updates: Partial<Issue>
): Promise<Issue | null> => {
  if (!ObjectId.isValid(id)) return null;

  const result = await issuesCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...updates,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  return result ?? null;
};

export const deleteIssue = async (
  id: string
): Promise<boolean> => {
  if (!ObjectId.isValid(id)) return false;

  const result = await issuesCollection.deleteOne({
    _id: new ObjectId(id),
  });

  return result.deletedCount > 0;
};
