import enrollmentService from "../services/enrollment.service.js";

class EnrollmentController {
  async enroll(req, res) {
    try {
      const { student_id, course_id } = req.body;

      const result = await enrollmentService.enrollStudent(req.user, student_id, course_id);

      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const data = await enrollmentService.getEnrollments();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOne(req, res) {
    try {
      const row = await enrollmentService.getEnrollmentById(req.params.id);
      if (!row) return res.status(404).json({ error: "Enrollment not found" });

      res.json(row);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      await enrollmentService.deleteEnrollment(req.params.id);
      res.json({ message: "Enrollment removed successfully" });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getMyCourses(req, res) {
  try {
    // Determine which student's courses to return:
    // - if the requester is a student -> their own id
    // - if the requester is an admin -> optionally use ?student_id= to fetch a student's courses
    const requesterRole = String(req.user.role || '').toLowerCase();
    let student_id = null;

    if (requesterRole === 'student') {
      student_id = req.user.id;
    } else if (requesterRole === 'admin') {
      if (!req.query.student_id) {
        return res.status(400).json({ error: 'Pour un admin, préciser student_id en query param.' });
      }
      student_id = Number(req.query.student_id);
    } else {
      return res.status(403).json({ error: 'Accès interdit : rôle insuffisant.' });
    }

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

    res.json(result);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

}

export default new EnrollmentController();
