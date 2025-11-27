import notificationService from "../services/notification.service.js";
import prisma from "../db/prismaClient.js";

export async function sessionReminder() {
  const upcomingSessions = await prisma.session.findMany({
    where: {
      start_time: {
        gte: new Date(),
        lte: new Date(Date.now() + 30 * 60 * 1000)
      }
    },
    include: {
      course: true,
      course: { include: { studentCourses: true } }
    }
  });

  for (const session of upcomingSessions) {
    for (const sc of session.course.studentCourses) {
      await notificationService.sendNotification(
        sc.student_id,
        "Upcoming session",
        `Your session for ${session.course.name} starts soon.`,
        "reminder"
      );
    }
  }
}
