import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { SessionStatusBadge } from '../../components/teacher/SessionTable';
import { sessionsAPI, enrollmentsAPI, getErrorMessage } from '../../api';

const SessionDetail = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  const [session, setSession] = useState(null);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const sessionData = await sessionsAPI.getById(sessionId);
        setSession(sessionData);

        // Load enrolled students for this course
        if (sessionData.course_id) {
          const enrolledData = await enrollmentsAPI.byCourseSafe(sessionData.course_id);
          setStudents(enrolledData || []);
        }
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
  }, [sessionId]);

  if (isLoading) {
    return (
      <Layout>
        <Card className="p-8 text-center">
          <div className="inline-flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-300 mt-4">Chargement...</p>
        </Card>
      </Layout>
    );
  }

  if (!session) {
    return (
      <Layout>
        <Card className="p-8 text-center">
          <p className="text-red-400">Session non trouvée</p>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Session Info */}
        <Card className="p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Détails de la session</h1>
              <div className="flex items-center gap-4">
                <SessionStatusBadge status={session.status || 'upcoming'} />
              </div>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm mb-2">ID Session</p>
              <p className="text-white font-mono text-sm">{session.id}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-gray-400 text-sm mb-1">Date</p>
              <p className="text-white font-medium">
                {new Date(session.start_time).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Horaire</p>
              <p className="text-white font-medium">
                {new Date(session.start_time).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                -{' '}
                {new Date(session.end_time).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Salle</p>
              <p className="text-white font-medium">{session.room || 'Non spécifiée'}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Groupe</p>
              <p className="text-white font-medium">{session.group || 'Tous'}</p>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/10">
            <button
              onClick={() => navigate(-1)}
              className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
            >
              Retour
            </button>
            <button
              onClick={() => navigate(`/teacher/sessions/${sessionId}/qr`)}
              className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              🎯 Démarrer la présence (Générer QR)
            </button>
            <button
              onClick={() => navigate(`/teacher/sessions/${sessionId}/attendances`)}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              📊 Voir les présences
            </button>
          </div>
        </Card>

        {/* Students List */}
        <Card className="p-8">
          <h2 className="text-xl font-bold text-white mb-6">Étudiants inscrits ({students.length})</h2>
          {students.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Aucun étudiant inscrit à ce cours</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {students.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition"
                >
                  <div>
                    <p className="text-white font-medium">{enrollment.student?.full_name || 'N/A'}</p>
                    <p className="text-gray-400 text-sm">{enrollment.student?.email || 'N/A'}</p>
                  </div>
                  <div className="text-gray-400 text-sm">
                    {new Date(enrollment.enrolled_at).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default SessionDetail;
