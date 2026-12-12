
import { ObjectId } from "mongodb";
import { mongoDb } from "../config/database.js";

export type ActivityAction =
  | "issue_created"
  | "status_changed"
  | "priority_changed"
  | "assignment_changed"
  | "comment_added"
  | "comment_updated"
  | "comment_deleted";

export interface Activity {
  _id?: ObjectId;
  issueId: ObjectId;
  actorId: string;
  action: ActivityAction;
  details: string;
  createdAt: Date;
}

export const activitiesCollection =
  mongoDb.collection<Activity>("activities");
