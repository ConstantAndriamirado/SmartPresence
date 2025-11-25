
import attendanceService from "../services/attendance.service.js";
import PDFDocument from "pdfkit";

class AttendanceController {

  // Marquer présence
  async markAttendance(req, res) {
  try {
    let { session_id, qr_code_token, latitude, longitude } = req.body;
    const student_id = req.user.id;

    // Convertir les champs numériques
    const sessionId = parseInt(session_id, 10);
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    if (isNaN(sessionId)) {
      return res.status(400).json({ error: "session_id must be an integer" });
    }

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: "Invalid latitude or longitude" });
    }

    // Récupération du buffer de selfie si envoyé
    const selfieBuffer = req.file ? req.file.buffer : null;

    const attendance = await attendanceService.markAttendance({
      session_id: sessionId,
      student_id,
      qr_code_token,
      latitude: lat,
      longitude: lon,
      selfieBuffer,
    });

    return res.status(201).json(attendance);

  } catch (error) {
    console.error("Attendance Mark Error:", error);
    return res.status(400).json({ error: error.message });
  }
}


  // Liste par session
  async getBySession(req, res) {
    try {
      const attendances = await attendanceService.getBySession(req.params.sessionId);
      res.json(attendances);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // Historique étudiant
  async getByStudent(req, res) {
    try {
      const attendances = await attendanceService.getByStudent(req.params.studentId);
      res.json(attendances);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // Présence par cours
  async getByCourse(req, res) {
    try {
      const attendances = await attendanceService.getByCourse(req.params.courseId);
      res.json(attendances);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // Mise à jour
  async update(req, res) {
    try {
      const attendance = await attendanceService.updateAttendance(req.params.id, req.body);
      res.json(attendance);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // Suppression
  async delete(req, res) {
    try {
      await attendanceService.deleteAttendance(req.params.id);
      res.json({ message: "Attendance deleted" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async getPresenceStatus(req, res) {
  try {
    const sessionId = Number(req.params.sessionId);

    if (isNaN(sessionId)) {
      return res.status(400).json({ error: "sessionId must be a number" });
    }

    const result = await attendanceService.getPresenceStatus(sessionId);

    return res.json(result);

  } catch (err) {
    console.error("PresenceStatus Error:", err);
    return res.status(400).json({ error: err.message });
  }
}

async getSessionPresenceStats(req, res) {
  try {
    const sessionId = Number(req.params.sessionId);
    const stats = await attendanceService.getSessionPresenceStats(sessionId);
    return res.json(stats);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

async generateAttendancePdf(req, res) {
    try {
      const { sessionId } = req.params;

      // Récupérer les statistiques
      const stats = await attendanceService.getAttendanceStats(sessionId);

      // Initialise le PDF
      const doc = new PDFDocument();

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=session-${sessionId}-attendance.pdf`
      );

      doc.pipe(res);

      // --- HEADER DU PDF ---
      doc.fontSize(20).text(`Rapport de présence - Session #${sessionId}`, { align: "center" });
      doc.moveDown();

      // --- STATISTIQUES ---
      doc.fontSize(14).text(`Total étudiants : ${stats.total}`);
      doc.text(`Présents : ${stats.present}`);
      doc.text(`Absents : ${stats.absent}`);
      doc.text(`En retard : ${stats.late}`);
      doc.moveDown();

      const presenceRate = stats.total > 0 
        ? ((stats.present / stats.total) * 100).toFixed(2) 
        : 0;

      doc.fontSize(16).text(`Taux de présence : ${presenceRate}%`, { underline: true });
      doc.moveDown();

      // --- TABLEAU DES ÉTUDIANTS (optionnel mais utile) ---
      doc.fontSize(14).text("Liste des étudiants :", { underline: true });
      doc.moveDown(0.5);

      stats.list.forEach(att => {
        doc.fontSize(12).text(
          `- ${att.student?.first_name} ${att.student?.last_name} : ${att.status}`
        );
      });

      doc.end();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Erreur lors de la génération du PDF." });
    }
  }

}

export default new AttendanceController();
