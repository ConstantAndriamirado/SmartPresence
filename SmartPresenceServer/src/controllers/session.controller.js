import sessionService from "../services/session.service.js";
import { buildQrPayload } from "../utils/qr.js";

export const SessionController =  {
  /**
   * POST /sessions
   * Créer une session
   */
  async create(req, res) {
    try {
      const session = await sessionService.createSession(req.body);
      res.status(201).json({ data: session });
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ error: "Erreur lors de la création de la séance" });
    }
  },

  /**
   * GET /sessions
   * Récupérer toutes les séances (admin)
   */
  async getAllSessions(req, res) {
    try {
      const sessions = await sessionService.getAllSessions();
      res.json({ data: sessions });
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ error: "Erreur lors de la récupération des séances" });
    }
  },

  /**
   * GET /sessions/:id
   */
  async getOne(req, res) {
    try {
      const session = await sessionService.getSessionById(Number(req.params.id));
      if (!session) return res.status(404).json({ error: "Séance introuvable" });
      res.json({ data: session });
    } catch (error) {
      res.status(500).json({ error: "Erreur lors de la récupération" });
    }
  },

  /**
   * GET /sessions/course/:courseId
   * Récupérer toutes les séances d’un cours
   */
  async getByCourse(req, res) {
    try {
      const sessions = await sessionService.getCourseSessions(Number(req.params.courseId));
      res.json({ data: sessions });
    } catch (error) {
      res.status(500).json({ error: "Erreur lors de la récupération" });
    }
  },

  /**
   * GET /sessions/:id/qr
   * Obtenir le payload pour générer un QR code
   */
  async getQr(req, res) {
    try {
      const sessionId = Number(req.params.id);
      const session = await sessionService.getSessionQr(sessionId);

      if (!session) {
        return res.status(404).json({ error: "Séance introuvable" });
      }

      const payload = buildQrPayload(session.id, session.qr_code_token);
      res.json({ data: payload });

    } catch (error) {
      console.error("Error generating QR payload:", error);
      res.status(500).json({ error: "Erreur lors de la génération du QR" });
    }
  },

  /**
   * PATCH /sessions/:id/qr/regenerate
   * Permet au prof d'obtenir un nouveau QR token
   */
  async regenerateQr(req, res) {
    try {
      const sessionId = Number(req.params.id);
      const session = await sessionService.regenerateQr(sessionId);

      const payload = buildQrPayload(session.id, session.qr_code_token);
      res.json({ data: payload });

    } catch (error) {
      console.error("Error regenerating QR:", error);
      res.status(500).json({ error: "Erreur lors de la régénération du QR" });
    }
  },

  // Edit session
  async updateSession(req, res) {
    try {
      const sessionId = Number(req.params.id);
      const updatedSession = await sessionService.updateSession(sessionId, req.body);
      res.json({ data: updatedSession });
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(500).json({ error: "Erreur lors de la mise à jour de la séance" });
    }
  },

  // Delete session
  async deleteSession(req, res) {
    try {
      const sessionId = Number(req.params.id);
      const deletedByUserId = req.user?.id; // Récupérer l'ID de l'utilisateur authentifié
      const result = await sessionService.deleteSession(sessionId, deletedByUserId);
      res.json({ data: result });
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ error: "Erreur lors de la suppression de la séance" });
    }
  }
}

export default SessionController;
