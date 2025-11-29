import { Router } from "express";
import dashboardController from "../controllers/dashboard.controller.js";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';


const router = Router();

// ----- ADMIN -----
router.get(
  "/admin",
  authenticateToken,
  authorizeRoles(["admin"]),
  dashboardController.adminDashboard
);

// ----- TEACHER -----
router.get(
  "/teacher",
  authenticateToken,
  authorizeRoles(["teacher"]),
  dashboardController.teacherDashboard
);

// ----- STUDENT -----
router.get(
  "/student",
  authenticateToken,
  authorizeRoles(["student"]),
  dashboardController.studentDashboard
);

export default router;
