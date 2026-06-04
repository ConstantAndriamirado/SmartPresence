import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { enrollmentsAPI, coursesAPI, groupsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [enrollData, courseData, groupData] = await Promise.all([
        enrollmentsAPI.all(),
        coursesAPI.all(),
        groupsAPI.all(),
      ]);
      setEnrollments(enrollData);
      setCourses(courseData);
      setGroups(groupData);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await enrollmentsAPI.create(formData);
      setToast({ type: 'success', message: 'Inscription créée avec succès' });
      setShowModal(false);
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (enrollmentId) => {
    if (!confirm('Êtes-vous sûr de retirer cet étudiant du cours?')) return;
    try {
      await enrollmentsAPI.delete(enrollmentId);
      setToast({ type: 'success', message: 'Inscription supprimée' });
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const enrollmentFields = [
    {
      name: 'group_id',
      label: 'Groupe',
      type: 'select',
      required: true,
      options: groups.map(g => ({ label: g.name, value: g.id })),
    },
    {
      name: 'course_id',
      label: 'Cours',
      type: 'select',
      required: true,
      options: courses.map(c => ({ label: c.name, value: c.id })),
    },
    {
      name: 'session_date',
      label: 'Date du cours',
      type: 'date',
      required: true,
    },
    {
      name: 'start_time',
      label: 'Heure de début',
      type: 'time',
      required: true,
    },
    {
      name: 'end_time',
      label: 'Heure de fin',
      type: 'time',
      required: true,
    },
  ];

  const formatTime = (value) => {
    if (!value) return 'N/A';
    try {
      return new Date(value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'N/A';
    }
  };

  const displayedEnrollments = enrollments.map(e => ({
    ...e,
    group_name: e.group?.name || 'N/A',
    course_name: e.course?.name || 'N/A',
    session_date: e.session_date ? new Date(e.session_date).toLocaleDateString('fr-FR') : 'N/A',
    start_time: formatTime(e.start_time),
    end_time: formatTime(e.end_time),
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Sessions de Cours</h1>
            <p className="text-gray-400">Créer des sessions pour les groupes dans les cours</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouvelle session
          </button>
        </div>

        {/* Enrollments Table */}
        <DataTable
          columns={[
            { key: 'group_name', label: 'Groupe' },
            { key: 'course_name', label: 'Cours' },
            { key: 'session_date', label: 'Date' },
            { key: 'start_time', label: 'Début' },
            { key: 'end_time', label: 'Fin' },
          ]}
          data={displayedEnrollments}
          isLoading={loading}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title="Nouvelle session de cours"
          fields={enrollmentFields}
          onSubmit={handleCreate}
          onClose={() => setShowModal(false)}
          submitLabel="Créer session"
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminEnrollments;
