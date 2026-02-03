import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { sessionsAPI, dashboardAPI, getErrorMessage } from '../../api';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [todaySessions, setTodaySessions] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load dashboard stats for teacher
        const dashboardData = await dashboardAPI.teacher();
        setStats(dashboardData);

        // Load today's sessions
        try {
          const allSessions = await sessionsAPI.allForTeacher?.() || [];
          const today = new Date();
          const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
          const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

          const todayList = allSessions.filter((s) => {
            const sessionDate = new Date(s.start_time);
            return sessionDate >= todayStart && sessionDate < todayEnd;
          });

          setTodaySessions(todayList);
        } catch {
          // API endpoint might not exist yet
          setTodaySessions([]);
        }
      } catch (err) {
        const errorMsg = getErrorMessage(err);
        setToast({
          type: 'error',
          message: `Erreur: ${errorMsg}`,
        });
      }
    };

    loadData();
  }, []);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Bienvenue, {user?.full_name || 'Professeur'}! 👋
          </h1>
          <p className="text-gray-400">Tableau de bord du professeur</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Card className="p-6">
              <p className="text-gray-400 text-sm mb-2">📚 Cours enseignés</p>
              <p className="text-4xl font-bold text-white">{stats.total_courses || 0}</p>
            </Card>
            <Card className="p-6">
              <p className="text-gray-400 text-sm mb-2">📅 Sessions actives</p>
              <p className="text-4xl font-bold text-white">{stats.total_sessions || 0}</p>
            </Card>
            <Card className="p-6">
              <p className="text-gray-400 text-sm mb-2">✅ Présences enregistrées</p>
              <p className="text-4xl font-bold text-white">{stats.total_attendances || 0}</p>
            </Card>
          </div>
        )}

        {/* Today's Sessions */}
        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Sessions d'aujourd'hui</h2>
          {todaySessions.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Aucune session prévue pour aujourd'hui</p>
          ) : (
            <div className="space-y-4">
              {todaySessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                  onClick={() => navigate(`/teacher/sessions/${session.id}`)}
                >
                  <div className="flex-1">
                    <p className="text-white font-bold">{session.course?.name || 'Session'}</p>
                    <p className="text-gray-400 text-sm">
                      {new Date(session.start_time).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      - {session.room || 'Salle N/A'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        session.status === 'active'
                          ? 'bg-green-500/20 text-green-300'
                          : 'bg-blue-500/20 text-blue-300'
                      }`}
                    >
                      {session.status === 'active' ? '🔴 En cours' : '📅 À venir'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-6">
          <Card
            className="p-8 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/teacher/courses')}
          >
            <h3 className="text-2xl font-bold text-white mb-2">📚 Mes Cours</h3>
            <p className="text-gray-400 mb-6">Gérer vos cours et créer des sessions</p>
            <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors w-full">
              Voir tous les cours
            </button>
          </Card>

          <Card
            className="p-8 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/teacher/sessions/create')}
          >
            <h3 className="text-2xl font-bold text-white mb-2">➕ Créer une session</h3>
            <p className="text-gray-400 mb-6">Démarrer une nouvelle session de cours</p>
            <button className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors w-full">
              Créer une session
            </button>
          </Card>
        </div>

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default TeacherDashboard;
