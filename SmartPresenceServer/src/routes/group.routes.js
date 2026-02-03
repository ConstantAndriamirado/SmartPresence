import express from 'express';
import GroupController from '../controllers/group.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

// Anyone authenticated can view groups
router.get('/', authenticateToken, GroupController.getAll);
router.get('/:id', authenticateToken, GroupController.getOne);

// Only admin can manage groups
router.post('/', authenticateToken, authorizeRoles('admin'), GroupController.create);
router.put('/:id', authenticateToken, authorizeRoles('admin'), GroupController.update);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), GroupController.delete);

export default router;
