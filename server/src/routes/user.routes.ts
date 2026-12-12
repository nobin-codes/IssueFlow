
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";
import { getDevelopersHandler } from "../controllers/user.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/developers", requireRole("admin"), getDevelopersHandler);

export default router;
