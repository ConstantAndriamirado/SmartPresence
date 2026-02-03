import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { sessionsAPI, getErrorMessage } from '../../api';
import { Link } from 'react-router-dom';

const TeacherSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const data = await sessionsAPI.allForTeacher();
      setSessions(data || []);
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white">Mes Sessions</h1>
          <p className="text-gray-400">Liste de toutes vos sessions</p>
        </div>

        <Card className="p-6">
          {loading ? (
            <div>Chargement...</div>
          ) : (
            <div className="space-y-3">
              {sessions.length === 0 && <div>Aucune session trouvée.</div>}
              {sessions.map(s => (
                <div key={s.id} className="p-3 border rounded bg-white/5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{s.course?.name || 'N/A'}</div>
                    <div className="text-sm text-gray-400">{new Date(s.start_time).toLocaleString('fr-FR')}</div>
                    <div className="text-sm text-gray-400">Salle: {s.classroom || 'N/A'} — Groupe: {s.group || 'Tous'}</div>
                  </div>
                  <div>
                    <Link to={`/teacher/sessions/${s.id}`} className="px-3 py-2 bg-indigo-600 text-white rounded">Voir</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default TeacherSessions;
