import dashboardService from "../services/dashboard.service.js";

class DashboardController {

  async adminDashboard(req, res) {
    try {
      const data = await dashboardService.adminStats();
      res.json({ data });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async teacherDashboard(req, res) {
    try {
      const teacher_id = req.user.id;

      const data = await dashboardService.teacherStats(teacher_id);
      res.json({ data });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async studentDashboard(req, res) {
    try {
      const student_id = req.user.id;

      const data = await dashboardService.studentStats(student_id);
      res.json({ data });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

}

export default new DashboardController();
