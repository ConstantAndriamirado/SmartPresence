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
}

export default new EnrollmentController();
