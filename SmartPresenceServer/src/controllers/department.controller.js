import departmentService from "../services/department.service.js";

class DepartmentController {
  async create(req, res) {
    try {
      const department = await departmentService.createDepartment(req.body);
      res.status(201).json({ data: department });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const departments = await departmentService.getAllDepartments();
      res.json({ data: departments });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOne(req, res) {
    try {
      const department = await departmentService.getDepartmentById(req.params.id);
      if (!department) return res.status(404).json({ error: "Department not found" });
      res.json({ data: department });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req, res) {
    try {
      const updated = await departmentService.updateDepartment(req.params.id, req.body);
      res.json({ data: updated });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      await departmentService.deleteDepartment(req.params.id);
      res.json({ data: { message: "Department deleted successfully" } });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new DepartmentController();
