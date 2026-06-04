import prisma from "../db/prismaClient.js";

class DashboardService {

  // ---------- ADMIN ----------
  async adminStats() {
    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      totalDepartments,
      totalSessions,
      totalPresent,
      totalAbsent,
      sessionsToday
    ] = await Promise.all([
      prisma.user.count({ where: { role: "student" } }),
      prisma.user.count({ where: { role: "teacher" } }),
      prisma.course.count(),
      prisma.department.count(),
      prisma.session.count(),

      prisma.attendance.count({ where: { status: "present" } }),
      prisma.attendance.count({ where: { status: "absent" } }),

      prisma.session.findMany({
        where: {
          session_date: {
            gte: new Date(new Date().setHours(0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59))
          }
        }
      })
    ]);

    return {
      total_students: totalStudents,
      total_teachers: totalTeachers,
      total_courses: totalCourses,
      total_departments: totalDepartments,
      total_sessions: totalSessions,
      attendance_rate: totalPresent + totalAbsent > 0 ? Math.round((totalPresent / (totalPresent + totalAbsent)) * 100) : 0,
      totals: {
        present: totalPresent,
        absent: totalAbsent
      },
      sessions_today: sessionsToday,
      pending_enrollments: 0,
      inactive_users: 0
    };
  }

  // ---------- TEACHER ----------
  async teacherStats(teacher_id) {
    const courses = await prisma.course.findMany({
      where: { teacher_id },
      include: { sessions: true }
    });

    const courseIds = courses.map(c => c.id);

    const [
      totalStudents,
      totalPresent,
      totalAbsent
    ] = await Promise.all([
      prisma.studentCourse.count({
        where: { course_id: { in: courseIds } }
      }),
      prisma.attendance.count({
        where: { session: { course_id: { in: courseIds } }, status: "present" }
      }),
      prisma.attendance.count({
        where: { session: { course_id: { in: courseIds } }, status: "absent" }
      })
    ]);

    // Compute total sessions for these courses
    const totalSessions = await prisma.session.count({ where: { course_id: { in: courseIds } } });

    return {
      // Keys in snake_case to match frontend expectations
      total_courses: courses.length,
      total_sessions: totalSessions,
      total_attendances: totalPresent + totalAbsent,
      total_students: totalStudents,
      attendance: {
        present: totalPresent,
        absent: totalAbsent
      },
      courses
    };
  }

  // ---------- STUDENT ----------
  async studentStats(student_id) {
    const [
      myCourses,
      totalSessions,
      myPresence,
      myAbsences
    ] = await Promise.all([
      prisma.studentCourse.findMany({
        where: { student_id },
        include: { course: true }
      }),
      prisma.session.count(),
      prisma.attendance.count({ where: { student_id, status: "present" } }),
      prisma.attendance.count({ where: { student_id, status: "absent" } })
    ]);

    return {
      totalCourses: myCourses.length,
      totalSessions,
      attendance: {
        present: myPresence,
        absent: myAbsences
      },
      myCourses
    };
  }
}

export default new DashboardService();
