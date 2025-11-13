import { courseService } from '../services/course.service.js';

export const courseController = {
  // Tous les utilisateurs connectés peuvent voir les cours
  async getCourses(req, res) {
    try {
      const courses = await courseService.getAllCourses();
      res.json(courses);
    } catch (err) {
      res.status(500).json({ error: 'Erreur lors de la récupération des cours' });
    }
  },

  async getCourseById(req, res) {
    try {
      const course = await courseService.getCourseById(req.params.id);
      if (!course) return res.status(404).json({ error: 'Cours introuvable' });
      res.json(course);
    } catch (err) {
      res.status(500).json({ error: 'Erreur serveur' });
    }
  },

  // Seuls les TEACHERS et ADMINS peuvent créer un cours
  async createCourse(req, res) {
    try {
      const { title, description } = req.body;
      const teacherId = req.user.id;

      const course = await courseService.createCourse({
        title,
        description,
        teacherId,
      });

      res.status(201).json(course);
    } catch (err) {
      res.status(500).json({ error: 'Erreur lors de la création du cours' });
    }
  },

  // Seul le TEACHER créateur ou un ADMIN peut modifier le cours
  async updateCourse(req, res) {
    try {
      const id = Number(req.params.id);
      const existing = await courseService.getCourseById(id);

      if (!existing) return res.status(404).json({ error: 'Cours introuvable' });

      if (req.user.role !== 'ADMIN' && existing.teacherId !== req.user.id) {
        return res.status(403).json({ error: 'Vous ne pouvez modifier que vos cours.' });
      }

      const updated = await courseService.updateCourse(id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Erreur lors de la mise à jour du cours' });
    }
  },

  // Seul le TEACHER créateur ou un ADMIN peut supprimer le cours
  async deleteCourse(req, res) {
    try {
      const id = Number(req.params.id);
      const existing = await courseService.getCourseById(id);

      if (!existing) return res.status(404).json({ error: 'Cours introuvable' });

      if (req.user.role !== 'ADMIN' && existing.teacherId !== req.user.id) {
        return res.status(403).json({ error: 'Vous ne pouvez supprimer que vos cours.' });
      }

      await courseService.deleteCourse(id);
      res.json({ message: 'Cours supprimé avec succès.' });
    } catch (err) {
      res.status(500).json({ error: 'Erreur lors de la suppression du cours' });
    }
  },
};
