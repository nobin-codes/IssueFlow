
import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../auth.js";

export const requireAuth: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    res.locals.session = session;
    res.locals.user = session.user;

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    res.status(500).json({
      success: false,
      message: "Authentication verification failed.",
    });
  }
};
