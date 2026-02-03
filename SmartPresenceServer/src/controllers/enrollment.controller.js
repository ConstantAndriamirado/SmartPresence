import enrollmentService from "../services/enrollment.service.js";

class EnrollmentController {
  async enroll(req, res) {
    try {
      const { student_id, course_id } = req.body;

      const result = await enrollmentService.enrollStudent(req.user, student_id, course_id);

      res.status(201).json({ data: result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const data = await enrollmentService.getEnrollments();
      res.json({ data });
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
      await enrollmentService.deleteEnrollment(req.params.id);
      res.json({ data: { message: "Enrollment removed successfully" } });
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
