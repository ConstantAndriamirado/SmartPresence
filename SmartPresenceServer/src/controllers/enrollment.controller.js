import enrollmentService from "../services/enrollment.service.js";
import sessionService from "../services/session.service.js";

class EnrollmentController {
  async enroll(req, res) {
    try {
      const { group_id, course_id, session_date, start_time, end_time } = req.body;

      // Check if the course exists and get teacher_id
      const course = await enrollmentService.getCourseById(course_id);
      if (!course) {
        return res.status(404).json({ error: "Course not found." });
      }

      // Only admin or the teacher of the course can create sessions
      if (req.user.role !== 'admin' && course.teacher_id !== req.user.id) {
        return res.status(403).json({ error: "Only the course teacher or admin can create sessions." });
      }

      const sessionData = {
        course_id: Number(course_id),
        teacher_id: course.teacher_id,
        group_id: Number(group_id),
        session_date: new Date(session_date),
        start_time: new Date(`${session_date}T${start_time}`),
        end_time: new Date(`${session_date}T${end_time}`),
      };

      const session = await sessionService.createSession(sessionData);

      res.status(201).json({ data: session });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const sessions = await sessionService.getAllSessions();
      res.json({ data: sessions });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOne(req, res) {
    try {
      const row = await enrollmentService.getEnrollmentById(req.params.id);
      if (!row) return res.status(404).json({ error: "Enrollment not found" });

      res.json({ data: row });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const sessionId = Number(req.params.id);
      const session = await sessionService.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found." });
      }

      // Only admin or the teacher of the course can delete sessions
      if (req.user.role !== 'admin' && session.teacher_id !== req.user.id) {
        return res.status(403).json({ error: "Only the course teacher or admin can delete sessions." });
      }

      await sessionService.deleteSession(sessionId);
      res.json({ data: { message: "Session deleted successfully" } });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getMyCourses(req, res) {
  try {
    const student_id = req.user.id;

    const data = await enrollmentService.getCoursesByStudent(student_id);

    const result = data.map(e => {
      const course = e.course || {};

      return {
        enrollment_id: e.id,
        enrolled_at: e.enrolled_at,
        course: {
          id: course.id,
          name: course.name,
          code: course.code,
          description: course.description,
          department: course.department || null,
          teacher: course.teacher || null
        },
        sessions: (course.sessions || []).map(s => {
          const att = (s.attendances && s.attendances[0]) || null;
          return {
            id: s.id,
            session_date: s.session_date,
            start_time: s.start_time,
            end_time: s.end_time,
            status: att ? att.status : null,
            attendance: att
          };
        })
      };
    });

    res.json({ data: result });

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

  async getByCourse(req, res) {
    try {
      const courseId = req.params.courseId;
      const data = await enrollmentService.getEnrollmentsByCourse(courseId);
      res.json({ data });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

}

export default new EnrollmentController();
