import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import { useAuth } from '../../hooks';
import { enrollmentsAPI, attendancesAPI, getErrorMessage } from '../../api';
import Toast from '../../components/common/Toast';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ enrollments: 0, presences: 0, attendance_rate: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadDashboardStats();
    const interval = setInterval(loadDashboardStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardStats = async () => {
    setLoading(true);
    try {
      const courses = await enrollmentsAPI.myCourses();
      // Calculate simple stats from course data
      const enrollments = courses.length;
      let totalSessions = 0;
      let presentSessions = 0;

      // Count total sessions from enrolled courses
      courses.forEach(course => {
        if (course.course?.sessions) {
          course.course.sessions.forEach(session => {
            totalSessions++;
            console.log('Session ID:', session.id);
          });
        }
      });

      // Fetch attendance records for the current student and count unique session attendances
      const myAttendances = await attendancesAPI.byStudent(user.id);
      const attendedSessionIds = new Set();
      (myAttendances || []).forEach(a => {
        if (a.status === 'present' || a.status === 'late') {
          attendedSessionIds.add(a.session_id || a.session?.id);
        }
      });

      presentSessions = attendedSessionIds.size;

      const attendance_rate = totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 0;

      setStats({
        enrollments,
        presences: presentSessions,
        attendance_rate,
      });
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  // Format student number
  const getStudentDisplay = () => {
    if (!user) return '';
    let display = user.full_name;
    if (user.student_number) {
      const genderSuffix = user.gender && user.gender.toUpperCase() === 'F' ? 'F' : 'H';
      display += ` (${user.student_number} ${genderSuffix})`;
    }
    return display;
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Tableau de bord Étudiant</h1>
          {!loading && user && (
            <p className="text-gray-400">Bienvenue, {getStudentDisplay()}</p>
          )}
        </div>
        
        {loading ? (
          <div className="text-center text-gray-400">Chargement...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-indigo-400 mb-2">{stats.enrollments}</p>
                <p className="text-gray-400">Cours inscrits</p>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-green-400 mb-2">{stats.presences}</p>
                <p className="text-gray-400">Présences</p>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-yellow-400 mb-2">{stats.attendance_rate}%</p>
                <p className="text-gray-400">Taux d'assiduité</p>
              </div>
            </Card>
          </div>
        )}

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default StudentDashboard;
