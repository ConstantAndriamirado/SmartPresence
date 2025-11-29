import { Router } from "express";
import { authenticateToken} from '../middlewares/auth.middleware.js';
import notificationController from "../controllers/notification.controller.js";

const router = Router();

router.get("/me", authenticateToken, notificationController.myNotifications);
router.put("/:id/read", authenticateToken, notificationController.markAsRead);
router.delete("/clear", authenticateToken, notificationController.clearAll);
router.delete("/:id", authenticateToken, notificationController.deleteById);

export default router;
