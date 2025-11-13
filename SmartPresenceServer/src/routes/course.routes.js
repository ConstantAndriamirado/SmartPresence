import express from 'express';
import { courseController } from '../controllers/course.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

// Tous les utilisateurs connectés peuvent consulter
router.get('/', authenticateToken, courseController.getCourses);
router.get('/:id', authenticateToken, courseController.getCourseById);

// TEACHER et ADMIN peuvent créer
router.post(
  '/create-course',
  authenticateToken,
  authorizeRoles('teacher', 'admin'),
  courseController.createCourse
);

// ADMIN ou le TEACHER propriétaire peuvent modifier/supprimer
router.put('/:id', authenticateToken, courseController.updateCourse);
router.delete('/:id', authenticateToken, courseController.deleteCourse);

export default router;

