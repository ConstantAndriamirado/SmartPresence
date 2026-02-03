import prisma from "../db/prismaClient.js";

class NotificationService {

  async sendNotification(data) {
    // Support for both old API (separate parameters) and new API (object)
    let notificationData;
    
    if (typeof data === 'number') {
      // Old API: sendNotification(user_id, title, message, type)
      const [user_id, title, message, type = "general"] = arguments;
      notificationData = { user_id, title, message, type };
    } else {
      // New API: sendNotification({ user_id, title, message, type, metadata })
      notificationData = data;
    }

    // If a session_id is provided, try to avoid duplicate notifications for same user/session/type.
    // Note: the prisma client/schema might not yet include session_id (if migrations were not run).
    if (notificationData.session_id) {
      try {
        const existing = await prisma.notification.findFirst({
          where: {
            user_id: notificationData.user_id,
            type: notificationData.type || "general",
            session_id: notificationData.session_id
          }
        });
        if (existing) return existing;
      } catch (err) {
        // If session_id is not available in the generated client/schema, ignore dedupe and continue
        if (err && err.message && err.message.includes('Unknown argument `session_id`')) {
          // fall through to create without session_id
        } else {
          throw err;
        }
      }
    }

    // Try to create the notification including session_id if supported, otherwise create without it.
    try {
      return await prisma.notification.create({
        data: {
          user_id: notificationData.user_id,
          session_id: notificationData.session_id,
          title: notificationData.title,
          message: notificationData.message,
          type: notificationData.type || "general"
        }
      });
    } catch (err) {
      if (err && err.message && err.message.includes('Unknown argument `session_id`')) {
        // fallback to create without session_id
        return prisma.notification.create({
          data: {
            user_id: notificationData.user_id,
            title: notificationData.title,
            message: notificationData.message,
            type: notificationData.type || "general"
          }
        });
      }
      throw err;
    }
  }

  async getMyNotifications(user_id) {
    return prisma.notification.findMany({
      where: { user_id },
      orderBy: { created_at: "desc" }
    });
  }

  async getAllNotifications() {
    return prisma.notification.findMany({
      orderBy: { created_at: "desc" }
    });
  }

  async markAsRead(id, user_id) {
    return prisma.notification.update({
      where: { id },
      data: { is_read: true }
    });
  }

  async deleteById(id, user_id) {
    return prisma.notification.delete({
      where: { id }
    });
  }

  async clearAll(user_id) {
    return prisma.notification.deleteMany({
      where: { user_id }
    });
  }
}

export default new NotificationService();
