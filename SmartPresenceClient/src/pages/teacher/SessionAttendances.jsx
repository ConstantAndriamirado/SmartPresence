import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import AttendanceTable from '../../components/teacher/AttendanceTable';
import { attendancesAPI, sessionsAPI, getErrorMessage } from '../../api';

const SessionAttendances = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  const [session, setSession] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const sessionData = await sessionsAPI.getById(sessionId);
        setSession(sessionData);

        const attendanceData = await attendancesAPI.bySession(sessionId);
        // normalize status to lowercase to avoid mismatch (e.g., 'PRESENT')
        const normalized = (attendanceData || []).map(a => ({
          ...a,
          status: a.status ? String(a.status).toLowerCase() : a.status
        }));
        console.log('[SESSION ATTENDANCES] loaded', normalized);
        setAttendances(normalized);
      } catch (err) {
        const errorMsg = getErrorMessage(err);
        setToast({
          type: 'error',
          message: `Erreur: ${errorMsg}`,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
    // Refresh attendances every 5 seconds for real-time updates
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const handleStatusChange = async (attendanceId, newStatus) => {
    setIsSaving(true);
    try {
      // Update attendance status via API
      await attendancesAPI.update(attendanceId, { status: newStatus });

      // Update local state
      const normalized = String(newStatus).toLowerCase();
      setAttendances((prev) =>
        prev.map((att) => (att.id === attendanceId ? { ...att, status: normalized } : att))
      );

      setToast({
        type: 'success',
        message: '✅ Statut mis à jour',
      });
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({
        type: 'error',
        message: `Erreur: ${errorMsg}`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleVerifyChange = async (attendanceId, isVerified) => {
    setIsSaving(true);
    try {
      // Update verification status
      await attendancesAPI.update(attendanceId, { verified: isVerified });

      // Update local state
      setAttendances((prev) => prev.map((att) => (att.id === attendanceId ? { ...att, verified: isVerified } : att)));

      setToast({
        type: 'success',
        message: isVerified ? '✅ Présence vérifiée' : '⚠️ Présence non vérifiée',
      });
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({
        type: 'error',
        message: `Erreur: ${errorMsg}`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const stats = {
    total: attendances.length,
    present: attendances.filter((a) => a.status === 'present').length,
    late: attendances.filter((a) => a.status === 'late').length,
    absent: attendances.filter((a) => a.status === 'absent').length,
  };

  if (isLoading) {
    return (
      <Layout>
        <Card className="p-8 text-center">
          <div className="inline-flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-300 mt-4">Chargement des présences...</p>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Présences de la session</h1>
            <p className="text-gray-400">
              {session?.course?.name} - {new Date(session?.start_time).toLocaleDateString('fr-FR')}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/teacher/sessions/${sessionId}/qr`)}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              🎯 Afficher QR
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
            >
              Retour
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="p-6 text-center">
            <p className="text-gray-400 text-sm mb-2">Total</p>
            <p className="text-3xl font-bold text-white">{stats.total}</p>
          </Card>
          <Card className="p-6 text-center border-l-4 border-green-500">
            <p className="text-gray-400 text-sm mb-2">Présents</p>
            <p className="text-3xl font-bold text-green-400">{stats.present}</p>
          </Card>
          <Card className="p-6 text-center border-l-4 border-yellow-500">
            <p className="text-gray-400 text-sm mb-2">En retard</p>
            <p className="text-3xl font-bold text-yellow-400">{stats.late}</p>
          </Card>
          <Card className="p-6 text-center border-l-4 border-red-500">
            <p className="text-gray-400 text-sm mb-2">Absents</p>
            <p className="text-3xl font-bold text-red-400">{stats.absent}</p>
          </Card>
        </div>

        {/* Attendance Table */}
        <AttendanceTable
          attendances={attendances}
          onStatusChange={handleStatusChange}
          onVerifyChange={handleVerifyChange}
        />

        {isSaving && (
          <Card className="p-4 text-center mt-4">
            <p className="text-gray-300">Sauvegarde en cours...</p>
          </Card>
        )}

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default SessionAttendances;
