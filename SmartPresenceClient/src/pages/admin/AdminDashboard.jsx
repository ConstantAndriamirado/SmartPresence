import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import StatCard from '../../components/admin/StatCard';
import Toast from '../../components/common/Toast';
import { dashboardAPI, getErrorMessage } from '../../api';
import { Users, BookOpen, BarChart3, Calendar, AlertCircle, TrendingUp, DoorOpen, Bell } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [todaysSessions, setTodaysSessions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const dashboardData = await dashboardAPI.admin();
        setStats(dashboardData);

        // Load today's sessions
        if (dashboardData.sessions_today) {
          setTodaysSessions(dashboardData.sessions_today.slice(0, 5));
        }

        // Generate alerts
        const newAlerts = [];
        if (dashboardData.pending_enrollments > 0) {
          newAlerts.push({
            id: 1,
            type: 'info',
            message: `${dashboardData.pending_enrollments} inscriptions en attente`,
          });
        }
        if (dashboardData.inactive_users > 0) {
          newAlerts.push({
            id: 2,
            type: 'warning',
            message: `${dashboardData.inactive_users} utilisateurs inactifs`,
          });
        }
        setAlerts(newAlerts);
      } catch (err) {
        const errorMsg = getErrorMessage(err);
        setToast({
          type: 'error',
          message: `Erreur: ${errorMsg}`,
        });
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <Card className="p-8 text-center">
          <div className="inline-flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-300 mt-4">Chargement du tableau de bord...</p>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Bienvenue, {user?.full_name || 'Admin'}! 🛡️
          </h1>
          <p className="text-gray-400">Tableau de bord administrateur - Vue d'ensemble du système</p>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="mb-8 space-y-2">
            {alerts.map(alert => (
              <Card key={alert.id} className="p-4 flex items-start gap-3 bg-amber-500/10 border border-amber-500/30">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-amber-200">{alert.message}</p>
              </Card>
            ))}
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Étudiants"
              value={stats.total_students || 0}
              color="blue"
              trend={stats.student_growth || 0}
            />
            <StatCard
              icon={<Users className="w-6 h-6" />}
              label="Professeurs"
              value={stats.total_teachers || 0}
              color="green"
            />
            <StatCard
              icon={<BookOpen className="w-6 h-6" />}
              label="Cours"
              value={stats.total_courses || 0}
              color="purple"
            />
            <StatCard
              icon={<Calendar className="w-6 h-6" />}
              label="Sessions"
              value={stats.total_sessions || 0}
              color="indigo"
            />
            <StatCard
              icon={<TrendingUp className="w-6 h-6" />}
              label="Taux présence"
              value={`${stats.attendance_rate || 0}%`}
              color="amber"
            />
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/admin/users')}
          >
            <Users className="w-8 h-8 text-blue-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Utilisateurs</h3>
            <p className="text-sm text-gray-400">Gérer les users</p>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/admin/courses')}
          >
            <BookOpen className="w-8 h-8 text-purple-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Cours</h3>
            <p className="text-sm text-gray-400">Gérer les cours</p>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/admin/enrollments')}
          >
            <BarChart3 className="w-8 h-8 text-green-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Inscriptions</h3>
            <p className="text-sm text-gray-400">Assigner étudiants</p>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/admin/departments')}
          >
            <BarChart3 className="w-8 h-8 text-amber-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Départements</h3>
            <p className="text-sm text-gray-400">Gérer dépts</p>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/admin/classrooms')}
          >
            <DoorOpen className="w-8 h-8 text-cyan-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Salles</h3>
            <p className="text-sm text-gray-400">Gérer salles</p>
          </Card>

          <Card
            className="p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => navigate('/admin/sessions')}
          >
            <Calendar className="w-8 h-8 text-rose-400 mb-3" />
            <h3 className="font-bold text-white mb-1">Sessions</h3>
            <p className="text-sm text-gray-400">Gérer sessions</p>
          </Card>
        </div>

        {/* Today's Sessions */}
        {todaysSessions.length > 0 && (
          <Card className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Sessions d'aujourd'hui</h2>
            <div className="space-y-3">
              {todaysSessions.map(session => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition"
                >
                  <div className="flex-1">
                    <p className="text-white font-bold">{session.course?.name || 'Cours'}</p>
                    <p className="text-gray-400 text-sm">
                      Prof: {session.teacher?.full_name || 'N/A'} • {new Date(session.start_time).toLocaleTimeString('fr-FR')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    session.status === 'active' ? 'bg-green-500/20 text-green-300' :
                    session.status === 'completed' ? 'bg-blue-500/20 text-blue-300' :
                    'bg-gray-500/20 text-gray-300'
                  }`}>
                    {session.status === 'active' ? '🔴 En cours' :
                     session.status === 'completed' ? '✓ Terminée' :
                     '📅 À venir'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminDashboard;

