import { Router } from "express";
import enrollmentController from "../controllers/enrollment.controller.js";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Only admin can enroll students
router.post("/create", authenticateToken, authorizeRoles("admin"), enrollmentController.enroll);
router.get("/all", authenticateToken, authorizeRoles("admin"), enrollmentController.getAll);
// Routes spécifiques d'abord (prévenir le chevauchement avec "/:id")
// `my-courses` : accessible aux utilisateurs authentifiés. Si l'utilisateur
// est un admin, il peut fournir `?student_id=` pour obtenir les cours d'un étudiant.
router.get("/my-courses", authenticateToken, enrollmentController.getMyCourses);
router.delete("/delete/:id", authenticateToken, authorizeRoles("admin"), enrollmentController.delete);
router.get("/:id", authenticateToken, authorizeRoles("admin"), enrollmentController.getOne);


export default router;
