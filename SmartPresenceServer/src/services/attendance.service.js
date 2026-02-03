
import prisma from "../db/prismaClient.js";
import { calculateDistance } from "../utils/geo.js";
import { uploadSelfie } from "../utils/storage.js";
import notificationService from "./notification.service.js";
class AttendanceService {

  // Marquer la présence via QR + selfie + GPS
   async markAttendance({ session_id, student_id, latitude, longitude, qr_code_token, selfieBuffer }) {

  // 1. Vérifier existence session
  const session = await prisma.session.findUnique({
    where: { id: session_id },
    include: {
      teacher: true,
      course: true,
      group: true
    }
  });

  // Récupérer les infos de l'étudiant
  const student = await prisma.user.findUnique({
    where: { id: student_id },
    include: { group: true }
  });

  if (!session) throw new Error("Session not found");

  // 2. Vérifier si la session est active
  // Permettre l'arrivée 30 minutes avant le début et jusqu'à la fin de la session
  const now = new Date();
  const thirtyMinutesBefore = new Date(session.start_time.getTime() - 30 * 60 * 1000);
  
  console.log('[SESSION TIME DEBUG]', {
    now: now.toISOString(),
    start_time: session.start_time,
    end_time: session.end_time,
    thirtyMinutesBefore: thirtyMinutesBefore.toISOString(),
    isActive: now >= thirtyMinutesBefore && now <= session.end_time,
    nowRaw: now,
    startRaw: session.start_time,
    endRaw: session.end_time
  });
  
  if (now < thirtyMinutesBefore || now > session.end_time) {
    throw new Error("Session is not currently active. You can mark attendance 30 minutes before the session starts.");
  }

  // 3. Vérifier QR code
  console.log("QR CODE VERIFICATION:");
  console.log("  Expected (from DB):", session.qr_code_token);
  console.log("  Received:", qr_code_token);
  console.log("  Match?", session.qr_code_token === qr_code_token);
  
  if (session.qr_code_token !== qr_code_token) {
    throw new Error("Invalid QR code");
  }

  // 4. Vérifier si l'étudiant appartient au groupe de la session
  // Récupérer le groupe de l'étudiant et le groupe de la session
  const studentGroup = student.group_id;
  const sessionGroup = session.group_id;

  console.log('[GROUP VERIFICATION DEBUG]', {
    studentId: student_id,
    studentGroup: studentGroup,
    sessionId: session_id,
    sessionGroup: sessionGroup,
    studentInGroup: studentGroup !== null && studentGroup !== undefined,
    sessionHasGroup: sessionGroup !== null && sessionGroup !== undefined,
    groupsMatch: studentGroup === sessionGroup
  });

  // Si la session n'a pas de groupe assigné, permettre l'accès (cours ouvert)
  // Sinon, vérifier que l'étudiant appartient au même groupe
  if (sessionGroup && studentGroup !== sessionGroup) {
    throw new Error("You are not enrolled in this group");
  }

  // 5. Vérification localisation (optionnelle)
  // Si la géolocalisation est disponible ET la session a une location configurée,
  // vérifier la distance. Sinon, permettre l'attendance sans vérification de distance.
  if (latitude !== null && longitude !== null && session.latitude && session.longitude) {
    const distance = calculateDistance(
      session.latitude,
      session.longitude,
      latitude,
      longitude
    );

    if (distance > 100) {
      throw new Error("You are too far from the class location");
    }
  } else if ((latitude === null || longitude === null) && session.latitude && session.longitude) {
    // Session has location but student couldn't provide coordinates
    console.warn(`Student ${student_id} marked attendance without coordinates for session ${session_id}`);
  } else {
    // Session doesn't have location configured, allow attendance without distance check
    console.log(`Session ${session_id} has no location configured, allowing attendance without distance check`);
  }

  // 6. Upload selfie si fourni
  let selfie_url = null;
  if (selfieBuffer) {
    selfie_url = await uploadSelfie(selfieBuffer);
  }

  // 7. Marquer présence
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
      verified: true,
      status: "present"
    },
    create: {
      session_id,
      student_id,
      selfie_url,
      latitude,
      longitude,
      verified: true,
      status: "present"
    }
  });

  // 8. Notification au teacher
  if (session.teacher_id) {
    await notificationService.sendNotification(
      session.teacher_id,
      "Nouvelle présence",
      `${student.full_name} a marqué sa présence pour le cours "${session.course.name}"`,
      "attendance_marked"
    );
  }

  // 9. Notification à l'étudiant
  await notificationService.sendNotification(
    student_id,
    "Présence enregistrée",
    `Votre présence au cours "${session.course.name}" a été enregistrée`,
    "attendance_success"
  );

  return attendance;
}


  // Liste des présences pour une séance
  async getBySession(sessionId) {
    return prisma.attendance.findMany({
      where: { session_id: Number(sessionId) },
      include: {
        student: {
          select: {
            id: true,
            full_name: true,
            email: true,
            student_number: true,
            gender: true,
            group: true
          }
        },
        session: {
          include: { group: true }
        }
      }
    });
  }

  //  Historique d'un étudiant
  async getByStudent(studentId) {
    return prisma.attendance.findMany({
      where: { student_id: Number(studentId) },
      include: {
        session: {
          include: {
            course: true,
            group: true
          }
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
    // Récupérer l'enregistrement actuel
    console.log("updateAttendance called with:", { id, data });
    
    const existing = await prisma.attendance.findUnique({
      where: { id: Number(id) },
      include: { session: { include: { course: true } }, student: true }
    });

    if (!existing) {
      throw new Error("Attendance record not found");
    }

    // Mettre à jour l'enregistrement
    const updated = await prisma.attendance.update({
      where: { id: Number(id) },
      data
    });

    // Si le statut a changé vers 'absent', envoyer une notification à l'étudiant
    if (data.status && data.status.toString().toLowerCase() === "absent") {
      try {
        const courseName = existing.session?.course?.name || "le cours";
        await notificationService.sendNotification(
          existing.student_id,
          "You are marked ABSENT",
          `You missed the session for ${courseName}.`,
          "attendance"
        );
      } catch (err) {
        // ne pas faire échouer la mise à jour si l'envoi de notification échoue
        console.error("Failed to send absent notification:", err);
      }
    }

    return updated;
  }

  // Suppression d'une présence
  async deleteAttendance(id) {
    return prisma.attendance.delete({
      where: { id: Number(id) }
    });
  }

  async getPresenceStatus(sessionId) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      course: {
        include: {
          studentCourses: {
            include: {
              student: true
            }
          }
        }
      }
    }
  });

  if (!session) {
    throw new Error("Session not found");
  }

  // Tous les étudiants inscrits
  const enrolledStudents = session.course.studentCourses.map(s => s.student);

  // Toutes les présences enregistrées
  const attendanceList = await prisma.attendance.findMany({
    where: { session_id: sessionId },
    include: { student: true }
  });

  // Classification
  const present = [];
  const late = [];
  const absentRecorded = [];
  const absentNoRecord = [];

  const attendanceMap = new Map();
  attendanceList.forEach(a => attendanceMap.set(a.student_id, a));

  // Parcourir chaque étudiant inscrit
  for (const student of enrolledStudents) {
    const record = attendanceMap.get(student.id);

    if (!record) {
      // Aucun enregistrement => absent total
      absentNoRecord.push(student);
      continue;
    }

    if (record.status === "present") {
      present.push(student);
    } else if (record.status === "late") {
      late.push(student);
    } else if (record.status === "absent") {
      absentRecorded.push(student);
    }
  }

  return {
    session_id: sessionId,
    course: session.course.name,

    present_count: present.length,
    late_count: late.length,
    absent_recorded_count: absentRecorded.length,
    absent_total_count: absentNoRecord.length,

    present,
    late,
    absentRecorded,
    absent_no_record: absentNoRecord
  };
}

async getSessionPresenceStats(sessionId) {
  // Récupération session + cours + étudiants inscrits
  const session = await prisma.session.findUnique({
    where: { id: Number(sessionId) },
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

  if (!session) {
    throw new Error("Session not found");
  }

  const enrolledStudents = session.course.studentCourses.map(sc => sc.student);

  const attendanceList = await prisma.attendance.findMany({
    where: { session_id: Number(sessionId) },
  });

  // Maps
  const attendanceMap = new Map();
  attendanceList.forEach(a => attendanceMap.set(a.student_id, a));

  let present = 0;
  let late = 0;
  let absentRecorded = 0;
  let absentNoRecord = 0;

  const detailed = [];

  for (const student of enrolledStudents) {
    const record = attendanceMap.get(student.id);

    if (!record) {
      absentNoRecord++;
      detailed.push({
        student_id: student.id,
        full_name: student.full_name,
        status: "absent_no_record"
      });
      continue;
    }

    if (record.status === "present") {
      present++;
    } else if (record.status === "late") {
      late++;
    } else if (record.status === "absent") {
      absentRecorded++;
    }

    detailed.push({
      student_id: student.id,
      full_name: student.full_name,
      status: record.status
    });
  }

  const total = enrolledStudents.length;
  const presentTotal = present + late;
  const absenceTotal = absentRecorded + absentNoRecord;

  const taux_presence = total > 0 ? Number(((presentTotal / total) * 100).toFixed(2)) : 0;
  const taux_absence = total > 0 ? Number(((absenceTotal / total) * 100).toFixed(2)) : 0;

  return {
    session_id: session.id,
    course: session.course.name,
    total_students: total,
    present,
    late,
    present_total: presentTotal,
    absent_recorded: absentRecorded,
    absent_no_record: absentNoRecord,
    absence_total: absenceTotal,

    taux_presence,
    taux_absence,

    detailed
  };
}

  async getAttendanceStats(sessionId) {
    const all = await prisma.attendance.findMany({
      where: { session_id: Number(sessionId) },
      include: {
        student: true,
      }
    });

    return {
      total: all.length,
      present: all.filter(a => a.status === "PRESENT").length,
      absent: all.filter(a => a.status === "ABSENT").length,
      late: all.filter(a => a.status === "LATE").length,
      list: all
    };
  }


}

export default new AttendanceService();
