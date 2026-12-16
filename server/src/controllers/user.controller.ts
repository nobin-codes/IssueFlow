
import type { RequestHandler } from "express";
import { ObjectId } from "mongodb";
import { mongoDb } from "../config/database.js";

// Get all developer accounts
export const getDevelopersHandler: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const developers = await mongoDb
      .collection("user")
      .find(
        { role: "developer" },
        {
          projection: {
            name: 1,
            email: 1,
          },
        },
      )
      .sort({ name: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: developers.length,
      data: developers.map((developer) => ({
        id: developer._id.toString(),
        name: developer.name,
        email: developer.email,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// Get customer accounts that can be promoted
export const getCustomersHandler: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const customers = await mongoDb
      .collection("user")
      .find(
        { role: "customer" },
        {
          projection: {
            name: 1,
            email: 1,
          },
        },
      )
      .sort({ name: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers.map((customer) => ({
        id: customer._id.toString(),
        name: customer.name,
        email: customer.email,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// Promote a customer to developer
export const promoteDeveloperHandler: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = Array.isArray(req.params.userId)
      ? req.params.userId[0]
      : req.params.userId;

    if (!userId || !ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
      return;
    }

    const objectId = new ObjectId(userId);

    const result = await mongoDb.collection("user").updateOne(
      {
        _id: objectId,
        role: "customer",
      },
      {
        $set: {
          role: "developer",
          updatedAt: new Date(),
        },
      },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({
        success: false,
        message: "Customer not found or already has another role.",
      });
      return;
    }

    const developer = await mongoDb.collection("user").findOne(
      { _id: objectId },
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
        },
      },
    );

    res.status(200).json({
      success: true,
      message: "User successfully promoted to developer.",
      data: {
        id: developer?._id.toString(),
        name: developer?.name,
        email: developer?.email,
        role: developer?.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
// Get a user's public profile
export const getUserProfileHandler: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = Array.isArray(req.params.userId)
      ? req.params.userId[0]
      : req.params.userId;

    if (!userId || !ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
      return;
    }

    const user = await mongoDb.collection("user").findOne(
      { _id: new ObjectId(userId) },
      {
        projection: {
          name: 1,
          role: 1,
        },
      },
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
