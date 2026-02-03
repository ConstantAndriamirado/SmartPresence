import { Router } from "express";
import enrollmentController from "../controllers/enrollment.controller.js";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Only admin can enroll students
router.post("/", authenticateToken, authorizeRoles("admin"), enrollmentController.enroll);
router.post("/create", authenticateToken, authorizeRoles("admin"), enrollmentController.enroll);
router.get("/", authenticateToken, authorizeRoles("admin"), enrollmentController.getAll);
router.get("/all", authenticateToken, authorizeRoles("admin"), enrollmentController.getAll);

router.get("/my-courses", authenticateToken, authorizeRoles("student"), enrollmentController.getMyCourses);
router.get('/course/:courseId', authenticateToken, authorizeRoles('admin','teacher'), enrollmentController.getByCourse);
router.delete("/:id", authenticateToken, authorizeRoles("admin"), enrollmentController.delete);
router.delete("/delete/:id", authenticateToken, authorizeRoles("admin"), enrollmentController.delete);
router.get("/:id", authenticateToken, authorizeRoles("admin"), enrollmentController.getOne);

export default router;
