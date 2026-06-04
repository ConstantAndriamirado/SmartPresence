import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import SessionFormModal from '../../components/admin/SessionFormModal';
import Toast from '../../components/common/Toast';
import { sessionsAPI, coursesAPI, classroomsAPI, groupsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sessionsData, coursesData, classroomsData, groupsData] = await Promise.all([
        sessionsAPI.all(),
        coursesAPI.all(),
        classroomsAPI.all(),
        groupsAPI.all(),
      ]);
      let filtered = sessionsData;
      
      if (statusFilter) {
        filtered = sessionsData.filter(s => s.status === statusFilter);
      }
      
      setSessions(filtered);
      setCourses(coursesData);
      setClassrooms(classroomsData);
      setGroups(groupsData || []);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [statusFilter, loadData]);

  const handleCreate = async (formData) => {
    try {
      await sessionsAPI.create(formData);
      setToast({ type: 'success', message: '✅ Session créée avec succès' });
      setShowModal(false);
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await sessionsAPI.update(editingSession.id, formData);
      setToast({ type: 'success', message: '✅ Session modifiée avec succès' });
      setShowModal(false);
      setEditingSession(null);
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (sessionId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette session?')) return;
    try {
      await sessionsAPI.delete(sessionId);
      setToast({ type: 'success', message: 'Session supprimée' });
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const formatTime = (value) => {
    if (!value) return 'N/A';
    try {
      return new Date(value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'N/A';
    }
  };

  const displayedSessions = sessions.map(s => ({
    ...s,
    course_name: s.course?.name || 'N/A',
    teacher_name: s.teacher?.full_name || s.course?.teacher?.full_name || 'N/A',
    group_name: s.group?.name || 'N/A',
    session_date: s.session_date ? new Date(s.session_date).toLocaleDateString('fr-FR') : 'N/A',
    start_time_formatted: formatTime(s.start_time),
    end_time_formatted: formatTime(s.end_time),
    status_label: s.status || (s.is_active ? '🔴 Actif' : '📅 Inactif'),
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Sessions</h1>
            <p className="text-gray-400">Créer et gérer les sessions de cours</p>
          </div>
          <button
            onClick={() => {
              setEditingSession(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouvelle session
          </button>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm text-gray-400 mb-2 block">Filtrer par statut</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg"
              >
                <option value="">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Sessions Table */}
        <DataTable
          columns={[
            { key: 'course_name', label: 'Cours' },
            { key: 'teacher_name', label: 'Professeur' },
            { key: 'group_name', label: 'Groupe' },
            { key: 'session_date', label: 'Date' },
            { key: 'start_time_formatted', label: 'Début' },
            { key: 'end_time_formatted', label: 'Fin' },
            { key: 'room', label: 'Salle' },
            { key: 'status_label', label: 'Statut' },
          ]}
          data={displayedSessions}
          isLoading={loading}
          onEdit={(session) => {
            setEditingSession(session);
            setShowModal(true);
          }}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <SessionFormModal
          isOpen={showModal}
          title={editingSession ? 'Modifier la session' : 'Nouvelle session'}
          courses={courses}
          classrooms={classrooms}
          groups={groups}
          initialData={editingSession}
          onSubmit={editingSession ? handleUpdate : handleCreate}
          onClose={() => {
            setShowModal(false);
            setEditingSession(null);
          }}
          submitLabel={editingSession ? 'Modifier' : 'Créer'}
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminSessions;
