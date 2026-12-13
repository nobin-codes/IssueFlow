
import { ObjectId } from "mongodb";
import {
  activitiesCollection,
  type Activity,
  type ActivityAction,
} from "../models/activity.model.js";

interface CreateActivityData {
  issueId: ObjectId;
  actorId: string;
  action: ActivityAction;
  details: string;
}

export const createActivity = async (
  data: CreateActivityData
): Promise<Activity> => {
  const activity: Activity = {
    ...data,
    createdAt: new Date(),
  };

  const result = await activitiesCollection.insertOne(activity);

  return {
    ...activity,
    _id: result.insertedId,
  };
};

export const getActivitiesByIssue = async (
  issueId: string
): Promise<Activity[]> => {
  if (!ObjectId.isValid(issueId)) return [];

  return activitiesCollection
    .find({ issueId: new ObjectId(issueId) })
    .sort({ createdAt: -1 })
    .toArray();
};

export const getAllActivities = async (): Promise<Activity[]> => {
  return activitiesCollection
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
};
