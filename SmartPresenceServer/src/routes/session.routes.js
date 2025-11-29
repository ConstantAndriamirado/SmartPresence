import express from 'express';
import SessionController from '../controllers/session.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

// TEACHER : créer séance
router.post(
  '/create',
  authenticateToken,
  authorizeRoles('teacher', 'admin'),
  SessionController.create
);

// TEACHER/ADMIN/STUDENT : voir toutes les séances d'un cours
router.get(
  '/course/:courseId',
  authenticateToken,
  SessionController.getByCourse
);

// Détails d'une séance
router.get(
  '/details/:id',
  authenticateToken,
  SessionController.getOne
);

// TEACHER : QR Token
router.get(
  '/:id/qr',
  authenticateToken,
  authorizeRoles('teacher', 'admin'),
  SessionController.getQr
);

// TEACHER : regenerate QR token for a session
router.patch(
  '/:id/qr/regenerate',
  authenticateToken,
  authorizeRoles('teacher', 'admin'),
  SessionController.regenerateQr
);

// Edit session
router.put(
  '/edit/:id',
  authenticateToken,
  authorizeRoles('teacher', 'admin'),
  SessionController.updateSession
);

// Delete session
router.delete(
  '/delete/:id',
  authenticateToken,
  authorizeRoles('admin' , 'teacher'),
  SessionController.deleteSession
);

export default router;
