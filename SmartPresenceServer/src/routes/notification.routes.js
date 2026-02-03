import { Router } from "express";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import notificationController from "../controllers/notification.controller.js";

const router = Router();

// Admin can create notifications
router.post("/", authenticateToken, authorizeRoles("admin"), notificationController.create);

// Admin can see all notifications
router.get("/", authenticateToken, authorizeRoles("admin"), notificationController.getAllNotifications);
router.get("/me", authenticateToken, notificationController.myNotifications);
router.put("/:id/read", authenticateToken, notificationController.markAsRead);
router.put("/:id", authenticateToken, notificationController.markAsRead);
router.delete("/clear", authenticateToken, notificationController.clearAll);
router.delete("/:id", authenticateToken, notificationController.deleteById);

export default router;
