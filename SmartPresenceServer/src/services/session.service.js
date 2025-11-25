import prisma from '../db/prismaClient.js';
import { generateQrToken } from "../utils/qr.js";

class SessionService {
  /**
   * Création d'une séance avec génération du QR Token
   */
  async createSession(data) {
    const qrToken = generateQrToken();

    return prisma.session.create({
      data: {
        course_id: data.course_id,
        teacher_id: data.teacher_id,
        session_date: data.session_date,
        start_time: data.start_time,
        end_time: data.end_time,
        latitude: data.latitude,
        longitude: data.longitude,
        qr_code_token: qrToken,
        classroom: data.classroom,
        group: data.group,
      },
    });
  }

  /**
   * Récupérer les sessions d’un cours spécifique
   */
  async getCourseSessions(courseId) {
    return prisma.session.findMany({
      where: { course_id: courseId },
      orderBy: { session_date: "desc" },
    });
  }

  /**
   * Récupérer une séance spécifique
   */
  async getSessionById(sessionId) {
    return prisma.session.findUnique({
      where: { id: sessionId },
    });
  }

  /**
   * Renvoie le QR Token actuel d'une session
   * (pour générer le QR code côté frontend)
   */
  async getSessionQr(sessionId) {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      select: { id: true, qr_code_token: true },
    });

    return session;
  }

  /**
   * Régénère un nouveau QR token (anti-fraude)
   * Utilisé si un QR est compromis
   */
  async regenerateQr(sessionId) {
    const newToken = generateQrToken();

    return prisma.session.update({
      where: { id: sessionId },
      data: { qr_code_token: newToken },
    });
  }

  // Edit session
  async updateSession(sessionId, data) {
    return prisma.session.update({
      where: { id: sessionId },
      data: {
        session_date: data.session_date,
        start_time: data.start_time,
        end_time: data.end_time,
        latitude: data.latitude,
        longitude: data.longitude,
        classroom: data.classroom,
        group: data.group,
      },
    });
  }

  // Delete session
  async deleteSession(sessionId) {
    return prisma.session.delete({
      where: { id: sessionId },
    });
  }
}

export default new SessionService();
