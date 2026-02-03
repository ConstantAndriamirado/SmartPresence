import express from 'express';
import classroomController from '../controllers/classroom.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

// All authenticated users can view classrooms
router.get('/', authenticateToken, classroomController.getAll);
router.get('/:id', authenticateToken, classroomController.getOne);

// Only admin can create, update, delete classrooms
router.post('/', authenticateToken, authorizeRoles('admin'), classroomController.create);
router.put('/:id', authenticateToken, authorizeRoles('admin'), classroomController.update);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), classroomController.delete);

export default router;
