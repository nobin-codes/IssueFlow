
import { ObjectId } from "mongodb";
import {
  commentsCollection,
  type Comment,
} from "../models/comment.model.js";

export const createComment = async (
  data: Pick<Comment, "issueId" | "authorId" | "content">
): Promise<Comment> => {
  const now = new Date();

  const comment: Comment = {
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  const result = await commentsCollection.insertOne(comment);

  return {
    ...comment,
    _id: result.insertedId,
  };
};

export const getCommentsByIssue = async (
  issueId: string
): Promise<Comment[]> => {
  if (!ObjectId.isValid(issueId)) return [];

  return commentsCollection
    .find({ issueId: new ObjectId(issueId) })
    .sort({ createdAt: 1 })
    .toArray();
};

export const getCommentById = async (
  id: string
): Promise<Comment | null> => {
  if (!ObjectId.isValid(id)) return null;

  return commentsCollection.findOne({
    _id: new ObjectId(id),
  });
};

export const updateComment = async (
  id: string,
  content: string
): Promise<Comment | null> => {
  if (!ObjectId.isValid(id)) return null;

  const result = await commentsCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        content,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  return result ?? null;
};

export const deleteComment = async (
  id: string
): Promise<boolean> => {
  if (!ObjectId.isValid(id)) return false;

  const result = await commentsCollection.deleteOne({
    _id: new ObjectId(id),
  });

  return result.deletedCount > 0;
};
