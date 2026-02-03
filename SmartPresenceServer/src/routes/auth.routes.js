import express from 'express';
import { register, login, refreshToken, logout, changePassword } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.patch('/password', authenticateToken, changePassword); // Endpoint pour changer le mot de passe

export default router;
