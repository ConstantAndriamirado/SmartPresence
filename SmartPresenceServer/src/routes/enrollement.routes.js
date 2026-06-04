import { Router } from "express";
import enrollmentController from "../controllers/enrollment.controller.js";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Only teacher or admin can create sessions
router.post("/", authenticateToken, authorizeRoles("teacher", "admin"), enrollmentController.enroll);
router.post("/create", authenticateToken, authorizeRoles("teacher", "admin"), enrollmentController.enroll);
router.get("/", authenticateToken, authorizeRoles("admin", "teacher"), enrollmentController.getAll);
router.get("/all", authenticateToken, authorizeRoles("admin", "teacher"), enrollmentController.getAll);

router.get("/my-courses", authenticateToken, authorizeRoles("student"), enrollmentController.getMyCourses);
router.get('/course/:courseId', authenticateToken, authorizeRoles('admin','teacher'), enrollmentController.getByCourse);
router.delete("/:id", authenticateToken, authorizeRoles("teacher", "admin"), enrollmentController.delete);
router.delete("/delete/:id", authenticateToken, authorizeRoles("teacher", "admin"), enrollmentController.delete);
router.get("/:id", authenticateToken, authorizeRoles("admin"), enrollmentController.getOne);

export default router;
