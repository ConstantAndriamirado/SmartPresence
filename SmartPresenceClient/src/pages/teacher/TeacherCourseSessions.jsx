import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { SessionTable } from '../../components/teacher/SessionTable';
import { sessionsAPI, getErrorMessage } from '../../api';

const TeacherCourseSessions = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();

  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const data = await sessionsAPI.byCourse(courseId);
        setSessions(data || []);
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

    loadSessions();
  }, [courseId]);

  const handleSelectSession = (sessionId) => {
    navigate(`/teacher/sessions/${sessionId}`);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Sessions du cours</h1>
            <p className="text-gray-400">Gérez les sessions pour ce cours</p>
          </div>
          <button
            onClick={() => navigate(`/teacher/sessions/create?courseId=${courseId}`)}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            + Créer une session
          </button>
        </div>

        {isLoading ? (
          <Card className="p-8 text-center">
            <div className="inline-flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-300 mt-4">Chargement des sessions...</p>
          </Card>
        ) : (
          <SessionTable sessions={sessions} onSelectSession={handleSelectSession} />
        )}

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default TeacherCourseSessions;
