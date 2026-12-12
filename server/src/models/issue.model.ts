
import { ObjectId, type Document } from "mongodb";
import { mongoDb } from "../config/database.js";

export type IssueStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed";

export type IssuePriority =
  | "low"
  | "medium"
  | "high"
  | "critical";

export interface Issue extends Document {
  _id?: ObjectId;
  key: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  reporterId: string;
  assignedToId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const issuesCollection =
  mongoDb.collection<Issue>("issues");
