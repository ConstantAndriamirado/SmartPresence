import notificationService from "../services/notification.service.js";

class NotificationController {

  async myNotifications(req, res) {
    try {
      const notifications = await notificationService.getMyNotifications(req.user.id);
      res.json(notifications);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async markAsRead(req, res) {
    try {
      await notificationService.markAsRead(
        Number(req.params.id),
        req.user.id
      );
      res.json({ message: "Notification marked as read" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async deleteById(req, res) {
    try {
      await notificationService.deleteById(
        Number(req.params.id),
        req.user.id
      );
      res.json({ message: "Notification deleted" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
  async clearAll(req, res) {
    try {
      await notificationService.clearAll(req.user.id);
      res.json({ message: "All notifications cleared" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
}

export default new NotificationController();
