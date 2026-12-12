
import { ObjectId } from "mongodb";
import { mongoDb } from "../config/database.js";

export interface Comment {
  _id?: ObjectId;
  issueId: ObjectId;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export const commentsCollection =
  mongoDb.collection<Comment>("comments");
