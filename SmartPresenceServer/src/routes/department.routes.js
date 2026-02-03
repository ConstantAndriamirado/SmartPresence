import { Router } from "express";
import departmentController from "../controllers/department.controller.js";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

// Only admin can manage departments
// Support RESTful routes alongside legacy routes
router.post("/", authenticateToken, authorizeRoles("admin"), departmentController.create);
router.post("/create", authenticateToken, authorizeRoles("admin"), departmentController.create);
router.get("/", authenticateToken, authorizeRoles("admin"), departmentController.getAll);
router.get("/all", authenticateToken, authorizeRoles("admin"), departmentController.getAll);
router.get("/:id", authenticateToken, authorizeRoles("admin"), departmentController.getOne);
router.put("/:id", authenticateToken, authorizeRoles("admin"), departmentController.update);
router.put("/edit/:id", authenticateToken, authorizeRoles("admin"), departmentController.update);
router.delete("/:id", authenticateToken, authorizeRoles("admin"), departmentController.delete);
router.delete("/delete/:id", authenticateToken, authorizeRoles("admin"), departmentController.delete);

export default router;
