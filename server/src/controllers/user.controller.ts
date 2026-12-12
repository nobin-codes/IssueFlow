
import type { RequestHandler } from "express";
import { mongoDb } from "../config/database.js";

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
