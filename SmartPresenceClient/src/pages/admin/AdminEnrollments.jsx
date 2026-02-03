import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { enrollmentsAPI, coursesAPI, usersAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [enrollData, courseData, studentData] = await Promise.all([
        enrollmentsAPI.all(),
        coursesAPI.all(),
        usersAPI.byRole('student'),
      ]);
      setEnrollments(enrollData);
      setCourses(courseData);
      setStudents(studentData);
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
      name: 'student_id',
      label: 'Étudiant',
      type: 'select',
      required: true,
      options: students.map(s => ({ label: s.full_name, value: s.id })),
    },
    {
      name: 'course_id',
      label: 'Cours',
      type: 'select',
      required: true,
      options: courses.map(c => ({ label: c.name, value: c.id })),
    },
  ];

  const displayedEnrollments = enrollments.map(e => ({
    ...e,
    student_name: e.student?.full_name || 'N/A',
    course_name: e.course?.name || 'N/A',
    enrollment_date: new Date(e.created_at).toLocaleDateString('fr-FR'),
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Inscriptions</h1>
            <p className="text-gray-400">Inscrire et gérer les étudiants dans les cours</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouvelle inscription
          </button>
        </div>

        {/* Enrollments Table */}
        <DataTable
          columns={[
            { key: 'student_name', label: 'Étudiant' },
            { key: 'course_name', label: 'Cours' },
            { key: 'enrollment_date', label: 'Date inscription' },
          ]}
          data={displayedEnrollments}
          isLoading={loading}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title="Nouvelle inscription"
          fields={enrollmentFields}
          onSubmit={handleCreate}
          onClose={() => setShowModal(false)}
          submitLabel="Inscrire"
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminEnrollments;
