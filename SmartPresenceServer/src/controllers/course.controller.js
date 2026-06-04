import { courseService } from '../services/course.service.js';

export const courseController = {
  // Tous les utilisateurs connectés peuvent consulter les cours
  async getCourses(req, res) {
    try {
      const courses = await courseService.getAllCourses();
      res.json({ data: courses });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur lors de la récupération des cours.' });
    }
  },

  async getCourseById(req, res) {
    try {
      const course = await courseService.getCourseById(req.params.id);
      if (!course) return res.status(404).json({ error: 'Cours introuvable.' });
      res.json({ data: course });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // Seuls les teachers et admins peuvent créer un cours
  async createCourse(req, res) {
    try {
      const { name, code, description, department_id, teacher_id } = req.body;

      let finalTeacherId = req.user.id;
      if (req.user.role === 'admin' && teacher_id) {
        finalTeacherId = Number(teacher_id);
      }

      const course = await courseService.createCourse({
        name,
        code,
        description,
        department_id: department_id ? Number(department_id) : null,
        teacher_id: finalTeacherId,
      });

      res.status(201).json({ data: course });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur lors de la création du cours.' });
    }
  },

  // Seul le teacher auteur ou admin peut modifier
  async updateCourse(req, res) {
    try {
      const id = Number(req.params.id);
      const existing = await courseService.getCourseById(id);

      if (!existing) return res.status(404).json({ error: 'Cours introuvable.' });

      if (req.user.role !== 'admin' && existing.teacher_id !== req.user.id) {
        return res.status(403).json({ error: 'Accès refusé.' });
      }

      const updateData = { ...req.body };
      if (updateData.teacher_id) updateData.teacher_id = Number(updateData.teacher_id);
      if (updateData.department_id) updateData.department_id = Number(updateData.department_id);

      const updated = await courseService.updateCourse(id, updateData);
      res.json({ data: updated });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur lors de la mise à jour du cours.' });
    }
  },

  // Seul le teacher auteur ou admin peut supprimer
  async deleteCourse(req, res) {
    try {
      const id = Number(req.params.id);
      const existing = await courseService.getCourseById(id);

      if (!existing) return res.status(404).json({ error: 'Cours introuvable.' });

      if (req.user.role !== 'admin' && existing.teacher_id !== req.user.id) {
        return res.status(403).json({ error: 'Accès refusé.' });
      }

      await courseService.deleteCourse(id);
      res.json({ data: { message: 'Cours supprimé avec succès.' } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur lors de la suppression du cours.' });
    }
  },
};
