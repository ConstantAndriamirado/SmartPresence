import prisma from "../db/prismaClient.js";

class NotificationService {

  async sendNotification(user_id, title, message, type = "general") {
    return prisma.notification.create({
      data: {
        user_id,
        title,
        message,
        type
      }
    });
  }

  async getMyNotifications(user_id) {
    return prisma.notification.findMany({
      where: { user_id },
      orderBy: { created_at: "desc" }
    });
  }

  async markAsRead(id, user_id) {
    return prisma.notification.update({
      where: { id },
      data: { is_read: true }
    });
  }

  async clearAll(user_id) {
    return prisma.notification.deleteMany({
      where: { user_id }
    });
  }
}

export default new NotificationService();
