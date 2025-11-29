import prisma from "../db/prismaClient.js";
import notificationService from "../services/notification.service.js";

/**
 * Mark missing attendances as 'absent' for sessions that just ended
 * - windowMinutes: how far back from now to consider sessions that ended
 */
export async function markMissingAttendances({ windowMinutes = 15 } = {}) {
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMinutes * 60 * 1000);

  try {
    // Find sessions that ended in the window [windowStart, now]
    const sessions = await prisma.session.findMany({
      where: {
        end_time: { gte: windowStart, lte: now }
      },
      include: {
        course: { include: { studentCourses: { include: { student: true } } } }
      }
    });

    for (const session of sessions) {
      const enrolled = session.course?.studentCourses || [];

      // Get existing attendance student_ids for this session
      const existing = await prisma.attendance.findMany({
        where: { session_id: session.id },
        select: { student_id: true }
      });
      const existingIds = new Set(existing.map(e => e.student_id));

      for (const sc of enrolled) {
        const student = sc.student;
        if (!student) continue;

        if (existingIds.has(student.id)) {
          // already has a record
          continue;
        }

        // create absent attendance
        try {
          await prisma.attendance.create({
            data: {
              session_id: session.id,
              student_id: student.id,
              status: "absent",
              verified: false
            }
          });

          // send notification to student
          await notificationService.sendNotification(
            student.id,
            "Vous êtes marqué absent",
            `Vous avez manquez la session pour ${session.course?.name || "the course"}.`,
            "attendance"
          );

          console.log(`Marked absent & notified student ${student.id} for session ${session.id}`);
        } catch (err) {
          console.error(`Failed to mark absent for student ${student.id} session ${session.id}:`, err.message || err);
        }
      }
    }

  } catch (err) {
    console.error("Error in markMissingAttendances:", err.message || err);
  }
}

export default markMissingAttendances;
