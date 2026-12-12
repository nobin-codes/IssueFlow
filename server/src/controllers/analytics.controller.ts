
import type { RequestHandler } from "express";
import { mongoDb } from "../config/database.js";
import { issuesCollection } from "../models/issue.model.js";
import { activitiesCollection } from "../models/activity.model.js";

export const getAdminAnalyticsHandler: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const usersCollection = mongoDb.collection("user");

    const [
      totalUsers,
      totalCustomers,
      totalDevelopers,
      totalAdmins,
      totalIssues,
      openIssues,
      inProgressIssues,
      resolvedIssues,
      closedIssues,
      lowPriorityIssues,
      mediumPriorityIssues,
      highPriorityIssues,
      criticalPriorityIssues,
      recentActivities,
    ] = await Promise.all([
      usersCollection.countDocuments(),
      usersCollection.countDocuments({ role: "customer" }),
      usersCollection.countDocuments({ role: "developer" }),
      usersCollection.countDocuments({ role: "admin" }),

      issuesCollection.countDocuments(),
      issuesCollection.countDocuments({ status: "open" }),
      issuesCollection.countDocuments({ status: "in_progress" }),
      issuesCollection.countDocuments({ status: "resolved" }),
      issuesCollection.countDocuments({ status: "closed" }),

      issuesCollection.countDocuments({ priority: "low" }),
      issuesCollection.countDocuments({ priority: "medium" }),
      issuesCollection.countDocuments({ priority: "high" }),
      issuesCollection.countDocuments({ priority: "critical" }),

      activitiesCollection
        .aggregate([
          { $sort: { createdAt: -1 } },
          { $limit: 8 },
          {
            $lookup: {
              from: "issues",
              localField: "issueId",
              foreignField: "_id",
              as: "issue",
            },
          },
          {
            $lookup: {
              from: "user",
              let: { actorId: "$actorId" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: [
                        "$_id",
                        {
                          $convert: {
                            input: "$$actorId",
                            to: "objectId",
                            onError: null,
                            onNull: null,
                          },
                        },
                      ],
                    },
                  },
                },
                {
                  $project: {
                    name: 1,
                    email: 1,
                    role: 1,
                  },
                },
              ],
              as: "actor",
            },
          },
          {
            $project: {
              action: 1,
              details: 1,
              createdAt: 1,
              issue: {
                $arrayElemAt: ["$issue", 0],
              },
              actor: {
                $arrayElemAt: ["$actor", 0],
              },
            },
          },
        ])
        .toArray(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          customers: totalCustomers,
          developers: totalDevelopers,
          admins: totalAdmins,
        },
        issues: {
          total: totalIssues,
          byStatus: {
            open: openIssues,
            inProgress: inProgressIssues,
            resolved: resolvedIssues,
            closed: closedIssues,
          },
          byPriority: {
            low: lowPriorityIssues,
            medium: mediumPriorityIssues,
            high: highPriorityIssues,
            critical: criticalPriorityIssues,
          },
        },
        recentActivities,
      },
    });
  } catch (error) {
    next(error);
  }
};
