import prisma from '../db/prismaClient.js';
import { generateQrToken } from "../utils/qr.js";
import { getSessionStatus } from "../utils/session.js";
import notificationService from "./notification.service.js";

class SessionService {
  /**
   * Ajoute le statut à une session
   */
  _addSessionStatus(session) {
    if (!session) return session;
    return {
      ...session,
      status: getSessionStatus(session.start_time, session.end_time)
    };
  }

  /**
   * Ajoute le statut à plusieurs sessions
   */
  _addStatusToSessions(sessions) {
    return sessions.map(session => this._addSessionStatus(session));
  }

  /**
   * Création d'une séance avec génération du QR Token
   */
  async createSession(data) {
    const qrToken = generateQrToken();

    // Extract session_date from start_time if not provided
    let session_date = data.session_date;
    if (!session_date && data.start_time) {
      // Extract just the date part from start_time (format: YYYY-MM-DDTHH:mm)
      session_date = new Date(data.start_time);
    }

    // Create the session and include course info for notification messages
    const session = await prisma.session.create({
      data: {
        course_id: Number(data.course_id),
        teacher_id: data.teacher_id,
        session_date: session_date,
        start_time: data.start_time,
        end_time: data.end_time,
        latitude: data.latitude,
        longitude: data.longitude,
        qr_code_token: qrToken,
        classroom: data.classroom || data.room,
        group_id: data.group_id ? Number(data.group_id) : null,
      },
      include: { course: true }
    });

    // Auto-enroll students from the group to the course if not already enrolled
    if (data.group_id) {
      try {
        const groupStudents = await prisma.user.findMany({
          where: { group_id: Number(data.group_id), role: 'student' }
        });

        for (const student of groupStudents) {
          const existingEnrollment = await prisma.studentCourse.findUnique({
            where: {
              student_id_course_id: {
                student_id: student.id,
                course_id: Number(data.course_id)
              }
            }
          });

          if (!existingEnrollment) {
            await prisma.studentCourse.create({
              data: {
                student_id: student.id,
                course_id: Number(data.course_id)
              }
            });
          }
        }
      } catch (err) {
        console.error("Error auto-enrolling students:", err);
      }
    }

    // Notify enrolled students about the new session
    try {
      const enrolledStudents = await prisma.studentCourse.findMany({
        where: { course_id: data.course_id },
        include: { student: true }
      });

      const sessionDate = new Date(session.session_date).toLocaleDateString();
      const sessionTime = `${new Date(session.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

      for (const enrollment of enrolledStudents) {
        try {
          await notificationService.sendNotification({
            user_id: enrollment.student.id,
            session_id: session.id,
            title: "Nouvelle session programmée",
            message: `Une nouvelle session pour le cours "${session.course.name}" est programmée le ${sessionDate} à ${sessionTime}.`,
            type: "session_created"
          });
        } catch (err) {
          console.error(`Error sending notification to user ${enrollment.student.id}:`, err);
        }
      }

      // Optional: notify the teacher
      if (session.teacher_id) {
        try {
          await notificationService.sendNotification({
            user_id: session.teacher_id,
            session_id: session.id,
            title: "Session créée",
            message: `La session pour le cours "${session.course.name}" a bien été créée pour le ${sessionDate} à ${sessionTime}.`,
            type: "session_created"
          });
        } catch (err) {
          console.error(`Error sending notification to teacher ${session.teacher_id}:`, err);
        }
      }
    } catch (err) {
      console.error("Error while notifying enrolled students:", err);
    }

    // If the session starts within 30 minutes, send the reminder notifications immediately
    try {
      const now = new Date();
      const in30min = new Date(now.getTime() + 30 * 60000);
      const sessionStart = new Date(session.start_time);
      if (sessionStart <= in30min) {
        // send reminders to enrolled students and teacher
        const enrolledStudents2 = await prisma.studentCourse.findMany({
          where: { course_id: data.course_id },
          include: { student: true }
        });

        for (const enrollment of enrolledStudents2) {
          try {
            await notificationService.sendNotification({
              user_id: enrollment.student.id,
              session_id: session.id,
              title: "Session bientôt",
              message: `Votre session du cours "${session.course.name}" commence dans moins de 30 minutes.`,
              type: "session_reminder"
            });
          } catch (err) {
            console.error(`Error sending immediate reminder to user ${enrollment.student.id}:`, err);
          }
        }

        if (session.teacher_id) {
          try {
            await notificationService.sendNotification({
              user_id: session.teacher_id,
              session_id: session.id,
              title: "Session à venir",
              message: `Rappel: Votre session de "${session.course.name}" commence dans 30 minutes. Assurez-vous que tout est prêt.`,
              type: "session_reminder"
            });
          } catch (err) {
            console.error(`Error sending immediate reminder to teacher ${session.teacher_id}:`, err);
          }
        }
      }
    } catch (err) {
      console.error('Error while sending immediate session reminders:', err);
    }

    return session;
  }

  /**   * Récupérer toutes les sessions
   */
  async getAllSessions() {
    const sessions = await prisma.session.findMany({
      include: {
        course: true,
        teacher: { select: { id: true, full_name: true, email: true } },
        group: true,
      },
      orderBy: { session_date: "desc" }
    });
    return this._addStatusToSessions(sessions);
  }

  /**   * Récupérer les sessions d’un cours spécifique
   */
  async getCourseSessions(courseId) {
    const sessions = await prisma.session.findMany({
      where: { course_id: courseId },
      orderBy: { session_date: "desc" },
    });
    return this._addStatusToSessions(sessions);
  }

  /**
   * Récupérer une séance spécifique
   */
  async getSessionById(sessionId) {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });
    return this._addSessionStatus(session);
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
    // Récupérer la session actuelle et ses infos avant mise à jour
    const oldSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        course: true,
        teacher: true
      }
    });

    if (!oldSession) {
      throw new Error("Session not found");
    }

    // Mettre à jour la session
    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        session_date: data.session_date || oldSession.session_date,
        start_time: data.start_time || oldSession.start_time,
        end_time: data.end_time || oldSession.end_time,
        latitude: data.latitude !== undefined ? data.latitude : oldSession.latitude,
        longitude: data.longitude !== undefined ? data.longitude : oldSession.longitude,
        classroom: data.classroom || oldSession.classroom,
        group: data.group || oldSession.group,
      },
      include: {
        course: true,
        teacher: true
      }
    });

    // Vérifier s'il y a des changements significatifs
    const hasChanges = 
      (data.session_date && new Date(data.session_date).getTime() !== oldSession.session_date.getTime()) ||
      (data.start_time && new Date(data.start_time).getTime() !== oldSession.start_time.getTime()) ||
      (data.end_time && new Date(data.end_time).getTime() !== oldSession.end_time.getTime()) ||
      (data.latitude !== undefined && data.latitude !== oldSession.latitude) ||
      (data.longitude !== undefined && data.longitude !== oldSession.longitude) ||
      (data.classroom && data.classroom !== oldSession.classroom) ||
      (data.group && data.group !== oldSession.group);

    if (hasChanges) {
      // Récupérer tous les étudiants inscrits au cours
      const enrolledStudents = await prisma.studentCourse.findMany({
        where: { course_id: oldSession.course_id },
        include: { student: true }
      });

      // Préparer le message avec les détails des modifications
      const changeDetails = [];
      if (data.session_date && new Date(data.session_date).getTime() !== oldSession.session_date.getTime()) {
        changeDetails.push(`Date: ${new Date(oldSession.session_date).toLocaleDateString()} → ${new Date(data.session_date).toLocaleDateString()}`);
      }
      if (data.start_time && new Date(data.start_time).getTime() !== oldSession.start_time.getTime()) {
        changeDetails.push(`Début: ${new Date(oldSession.start_time).toLocaleTimeString()} → ${new Date(data.start_time).toLocaleTimeString()}`);
      }
      if (data.end_time && new Date(data.end_time).getTime() !== oldSession.end_time.getTime()) {
        changeDetails.push(`Fin: ${new Date(oldSession.end_time).toLocaleTimeString()} → ${new Date(data.end_time).toLocaleTimeString()}`);
      }
      if (data.classroom && data.classroom !== oldSession.classroom) {
        const oldClassroom = oldSession.classroom ? oldSession.classroom : "(aucune salle définie)";
        changeDetails.push(`Salle: ${oldClassroom} → ${data.classroom}`);
      }
      if (data.group && data.group !== oldSession.group) {
        const oldGroup = oldSession.group ? oldSession.group : "(aucun groupe défini)";
        changeDetails.push(`Groupe: ${oldGroup} → ${data.group}`);
      }

      const changesSummary = changeDetails.length > 0 ? changeDetails.join(", ") : "Modifications apportées";

      // Envoyer les notifications aux étudiants inscrits
      for (const enrollment of enrolledStudents) {
        const message = `Une mise à jour pour le cours "${oldSession.course.name}" a été apportée: ${changesSummary}`;
        await notificationService.sendNotification(
          enrollment.student.id,
          "Mise à jour de session",
          message,
          "session_updated"
        );
      }

      // Notification au professeur
      if (oldSession.teacher_id) {
        await notificationService.sendNotification(
          oldSession.teacher_id,
          "Session mise à jour",
          `La session du cours "${oldSession.course.name}" a été mise à jour.`,
          "session_updated"
        );
      }
    }

    return updatedSession;
  }

  // Delete session
  async deleteSession(sessionId, deletedByUserId = null) {
    // Récupérer les infos de la session avant suppression
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        course: true,
        teacher: true
      }
    });

    if (!session) {
      throw new Error("Session not found");
    }

    // Récupérer les infos de la personne qui supprime
    let deletedByName = "Administrateur";
    if (deletedByUserId) {
      const deletedByUser = await prisma.user.findUnique({
        where: { id: deletedByUserId }
      });
      if (deletedByUser) {
        deletedByName = deletedByUser.full_name;
      }
    }

    // Récupérer tous les étudiants inscrits au cours
    const enrolledStudents = await prisma.studentCourse.findMany({
      where: { course_id: session.course_id },
      include: { student: true }
    });

    // Supprimer la session
    await prisma.session.delete({
      where: { id: sessionId },
    });

    // Préparer les détails pour les notifications
    const sessionDate = new Date(session.session_date).toLocaleDateString();
    const sessionTime = `${new Date(session.start_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${new Date(session.end_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

    // Envoyer les notifications aux étudiants inscrits
    for (const enrollment of enrolledStudents) {
      const message = `La session du cours "${session.course.name}" programmée le ${sessionDate} à ${sessionTime} a été annulée par ${deletedByName}`;
      await notificationService.sendNotification(
        enrollment.student.id,
        "Session annulée",
        message,
        "session_cancelled"
      );
    }

    // Notification au professeur
    if (session.teacher_id) {
      const message = `Votre session du cours "${session.course.name}" programmée le ${sessionDate} à ${sessionTime} a été annulée par ${deletedByName}`;
      await notificationService.sendNotification(
        session.teacher_id,
        "Session annulée",
        message,
        "session_cancelled"
      );
    }

    return { success: true, message: "Session supprimée et notifications envoyées" };
  }
}

export default new SessionService();
