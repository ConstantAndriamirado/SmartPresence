import express from 'express';
import { userController } from '../controllers/user.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

//  Routes accessibles à tous les utilisateurs connectés
router.get('/me', authenticateToken, userController.getProfile);
router.put('/me', authenticateToken, userController.updateProfile);

//  Routes réservées à l'admin
router.get('/all', authenticateToken, authorizeRoles('admin'), userController.getAllUsers);
router.get('/:id', authenticateToken, authorizeRoles('admin'), userController.getUserById);
router.post('/create-user', authenticateToken, authorizeRoles('admin'), userController.createUser);
router.put('/edit/:id', authenticateToken, authorizeRoles('admin'), userController.updateUser);
router.delete('/delete/:id', authenticateToken, authorizeRoles('admin'), userController.deleteUser);

export default router;
