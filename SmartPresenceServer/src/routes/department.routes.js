import { Router } from "express";
import departmentController from "../controllers/department.controller.js";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Only admin can manage departments
router.post("/create", authenticateToken, authorizeRoles("admin"), departmentController.create);
router.get("/all", authenticateToken, authorizeRoles("admin"), departmentController.getAll);
router.get("/:id", authenticateToken, authorizeRoles("admin"), departmentController.getOne);
router.put("/edit/:id", authenticateToken, authorizeRoles("admin"), departmentController.update);
router.delete("/delete/:id", authenticateToken, authorizeRoles("admin"), departmentController.delete);

export default router;
