// services/attendance.service.js
import prisma from "../db/prismaClient.js";
import { calculateDistance } from "../utils/geo.js";
import { uploadSelfie } from "../utils/storage.js";

class AttendanceService {

  // Marquer la présence via QR + selfie + GPS
  async markAttendance({ session_id, student_id, latitude, longitude, qr_code_token, selfieBuffer }) {
    const session = await prisma.session.findUnique({
      where: { id: session_id }
    });

    if (!session) {
      throw new Error("Session not found");
    }

    if (session.qr_code_token !== qr_code_token) {
      throw new Error("Invalid QR code");
    }

    // distance max = 100m
    if (latitude && longitude && session.latitude && session.longitude) {
      const distance = calculateDistance(
        session.latitude,
        session.longitude,
        latitude,
        longitude
      );

      if (distance > 100) {
        throw new Error("You are too far from the class location");
      }
    }

    // upload selfie
    let selfie_url = null;
    if (selfieBuffer) {
      selfie_url = await uploadSelfie(selfieBuffer);
    }

    const attendance = await prisma.attendance.upsert({
      where: {
        session_id_student_id: {
          session_id,
          student_id
        }
      },
      update: {
        selfie_url,
        latitude,
        longitude,
        status: "present"
      },
      create: {
        session_id,
        student_id,
        selfie_url,
        latitude,
        longitude,
        status: "present"
      }
    });

    return attendance;
  }

  // Liste des présences pour une séance
  async getBySession(sessionId) {
    return prisma.attendance.findMany({
      where: { session_id: Number(sessionId) },
      include: {
        student: { select: { id: true, full_name: true, email: true } }
      }
    });
  }

  //  Historique d'un étudiant
  async getByStudent(studentId) {
    return prisma.attendance.findMany({
      where: { student_id: Number(studentId) },
      include: {
        session: {
          include: { course: true }
        }
      }
    });
  }

  // Présences pour un cours
  async getByCourse(courseId) {
    return prisma.attendance.findMany({
      where: {
        session: {
          course_id: Number(courseId)
        }
      },
      include: {
        student: true,
        session: true
      }
    });
  }

  //  Mise à jour d'une présence
  async updateAttendance(id, data) {
    return prisma.attendance.update({
      where: { id: Number(id) },
      data
    });
  }

  // Suppression d'une présence
  async deleteAttendance(id) {
    return prisma.attendance.delete({
      where: { id: Number(id) }
    });
  }
}

export default new AttendanceService();
