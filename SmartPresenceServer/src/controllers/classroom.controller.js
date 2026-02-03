import classroomService from "../services/classroom.service.js";

class ClassroomController {
  async create(req, res) {
    try {
      const classroom = await classroomService.createClassroom(req.body);
      res.status(201).json({ data: classroom });
    } catch (error) {
      console.error('Error creating classroom:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const classrooms = await classroomService.getAllClassrooms();
      res.json({ data: classrooms });
    } catch (error) {
      console.error('Error getting classrooms:', error);
      res.status(500).json({ error: error.message });
    }
  }

  async getOne(req, res) {
    try {
      const classroom = await classroomService.getClassroomById(req.params.id);
      if (!classroom) return res.status(404).json({ error: "Classroom not found" });
      res.json({ data: classroom });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req, res) {
    try {
      const updated = await classroomService.updateClassroom(req.params.id, req.body);
      res.json({ data: updated });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      await classroomService.deleteClassroom(req.params.id);
      res.json({ data: { message: "Classroom deleted successfully" } });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default new ClassroomController();
