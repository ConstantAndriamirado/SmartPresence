import notificationService from "../services/notification.service.js";

class NotificationController {

  async create(req, res) {
    try {
      const notification = await notificationService.sendNotification(req.body);
      res.status(201).json({ data: notification });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async getAllNotifications(req, res) {
    try {
      const notifications = await notificationService.getAllNotifications();
      res.json({ data: notifications });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async myNotifications(req, res) {
    try {
      const notifications = await notificationService.getMyNotifications(req.user.id);
      res.json({ data: notifications });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async markAsRead(req, res) {
    try {
      await notificationService.markAsRead(
        Number(req.params.id),
        req.user.id
      );
      res.json({ data: { message: "Notification marked as read" } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async deleteById(req, res) {
    try {
      await notificationService.deleteById(
        Number(req.params.id),
        req.user.id
      );
      res.json({ data: { message: "Notification deleted" } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
  async clearAll(req, res) {
    try {
      await notificationService.clearAll(req.user.id);
      res.json({ data: { message: "All notifications cleared" } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}

export default new NotificationController();
