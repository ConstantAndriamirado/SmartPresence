import cron from "node-cron";
import prisma from "../db/prismaClient.js";
import notificationService from "../services/notification.service.js";

export function startSessionReminderCron() {
  // Exécuter la tâche chaque 1 minute
  cron.schedule("*/1 * * * *", async () => {
    console.log("CRON: Vérification sessions à venir...");

    try {
      const now = new Date();
      // Chercher les sessions commençant entre 29 et 31 minutes
      // Cela garantit qu'on capture chaque session une seule fois (±1 minute tolerance)
      const in29min = new Date(now.getTime() + 29 * 60000);
      const in31min = new Date(now.getTime() + 31 * 60000);

      // Chercher toutes les sessions commençant dans ~30 minutes (29-31 min)
      // Prefer DB-level filter to avoid sessions that already have a session_reminder notification
      let upcomingSessions;
      try {
        upcomingSessions = await prisma.session.findMany({
          where: {
            start_time: {
              gte: in29min,
              lte: in31min
            },
            // Only sessions that do NOT already have a session_reminder notification
            notifications: {
              none: { type: 'session_reminder' }
            }
          },
          include: {
            course: {
              include: {
                studentCourses: {
                  include: { student: true }
                }
              }
            }
          }
        });
      } catch (err) {
        // Fallback: if the schema/client does not yet support the notifications relation
        // (e.g., migration not applied), fall back to a simpler query and rely on
        // notification deduplication logic (or message-based fallback).
        if (err && err.message && err.message.includes('Unknown arg') || err.message.includes('notifications')) {
          upcomingSessions = await prisma.session.findMany({
            where: {
              start_time: {
                gte: in29min,
                lte: in31min
              }
            },
            include: {
              course: {
                include: {
                  studentCourses: {
                    include: { student: true }
                  }
                }
              }
            }
          });
        } else {
          throw err;
        }
      }

      console.log(`CRON: ${upcomingSessions.length} session(s) trouvée(s)`);

      for (const session of upcomingSessions) {
        console.log(`CRON: Envoi de notification pour session ${session.id}`);

        // Students
        for (const enrollment of session.course.studentCourses) {
          try {
            await notificationService.sendNotification({
              user_id: enrollment.student_id,
              session_id: session.id,
              title: "Session bientôt",
              message: `Votre session du cours "${session.course.name}" commence dans moins de 30 minutes.`,
              type: "session_reminder"
            });
            console.log(`CRON: Notification envoyée à l'utilisateur ${enrollment.student_id}`);
          } catch (error) {
            console.error(`CRON: Erreur lors de l'envoi de notification:`, error);
          }
        }

        // Teacher
        if (session.teacher_id) {
          try {
            await notificationService.sendNotification({
              user_id: session.teacher_id,
              session_id: session.id,
              title: "Session à venir",
              message: `Rappel: Votre session de "${session.course.name}" commence dans 30 minutes. Assurez-vous que tout est prêt.`,
              type: "session_reminder"
            });
            console.log(`CRON: Notification professeur envoyée pour session ${session.id}`);
          } catch (error) {
            console.error(`CRON: Erreur lors de l'envoi de notification au professeur:`, error);
          }
        }
      }
    } catch (error) {
      console.error("CRON: Erreur dans le cron sessionReminder:", error);
    }
  });
}
