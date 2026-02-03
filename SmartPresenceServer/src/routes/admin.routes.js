import express from "express";
import adminController from "../controllers/admin.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

// =============== MIDDLEWARE: Admin only ================
// Tous les endpoints d'admin requirent une authentification admin
router.use(authenticateToken);
router.use(authorizeRoles("admin"));

// =============== UTILISATEURS ÉTUDIANTS ================
router.post("/users/students", adminController.createStudent);
router.post("/users/teachers", adminController.createTeacher);
router.post("/users/admins", adminController.createAdmin);
router.get("/users", adminController.listUsers);
router.get("/users/:id", adminController.getUserById);
router.put("/users/:id", adminController.updateUser);
router.delete("/users/:id", adminController.deleteUser);

// =============== GROUPES ================
router.post("/groups", adminController.createGroup);
router.get("/groups", adminController.listGroups);
router.put("/groups/:id", adminController.updateGroup);
router.delete("/groups/:id", adminController.deleteGroup);

export default router;
