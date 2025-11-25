// routes/attendance.routes.js
import { Router } from "express";
import attendanceController from "../controllers/attendance.controller.js";
import {authenticateToken} from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import multer from "multer";

const router = Router();
const upload = multer();

// MARK ATTENDANCE (student)
router.post(
  "/mark",
  authenticateToken,
  authorizeRoles ("student"),
  upload.single("selfie"),
  (req, res) => attendanceController.markAttendance(req, res)
);

// GET attendances of session
router.get(
  "/session/:sessionId",
  authenticateToken,
  authorizeRoles ("teacher", "admin"),
  (req, res) => attendanceController.getBySession(req, res)
);

// GET attendance history of student
router.get(
  "/student/:studentId",
  authenticateToken,
  authorizeRoles ("teacher", "admin", "student"),
  (req, res) => attendanceController.getByStudent(req, res)
);

// GET attendance by course
router.get(
  "/course/:courseId",
  authenticateToken,
  authorizeRoles ("teacher", "admin"),
  (req, res) => attendanceController.getByCourse(req, res)
);

// UPDATE attendance
router.put(
  "/edit/:id",
  authenticateToken,
  authorizeRoles ("teacher", "admin"),
  (req, res) => attendanceController.update(req, res)
);

// DELETE attendance
router.delete(
  "/delete/:id",
  authenticateToken,
  authorizeRoles ("admin"),
  (req, res) => attendanceController.delete(req, res)
);

router.get(
  "/session/:sessionId/status",
  authenticateToken,
  authorizeRoles ("teacher", "admin"),
  attendanceController.getPresenceStatus
);

router.get(
  "/session/:sessionId/stats",
  authenticateToken,
  authorizeRoles ("teacher", "admin"),
 
  attendanceController.getSessionPresenceStats
);


router.get(
  "/:sessionId/stats/pdf",
  authenticateToken,

  attendanceController.generateAttendancePdf
);



export default router;
