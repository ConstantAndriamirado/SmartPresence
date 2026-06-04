import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { coursesAPI, usersAPI, departmentsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [coursesData, teachersData, deptData] = await Promise.all([
        coursesAPI.all(),
        usersAPI.byRole('teacher'),
        departmentsAPI.all(),
      ]);
      setCourses(coursesData);
      setTeachers(teachersData);
      setDepartments(deptData);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await coursesAPI.create(formData);
      setToast({ type: 'success', message: 'Cours créé avec succès' });
      setShowModal(false);
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await coursesAPI.update(editingCourse.id, formData);
      setToast({ type: 'success', message: 'Cours modifié avec succès' });
      setShowModal(false);
      setEditingCourse(null);
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (courseId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce cours?')) return;
    try {
      await coursesAPI.delete(courseId);
      setToast({ type: 'success', message: 'Cours supprimé' });
      await loadData();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const courseFields = [
    { name: 'code', label: 'Code du cours', required: true, disabled: true },
    { name: 'name', label: 'Nom du cours', required: true },
    {
      name: 'teacher_id',
      label: 'Professeur',
      type: 'select',
      required: true,
      options: teachers.map(t => ({ label: t.full_name, value: t.id })),
    },
    {
      name: 'department_id',
      label: 'Département',
      type: 'select',
      required: true,
      options: departments.map(d => ({ label: d.name, value: d.id })),
    },
    { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  ];

  const displayedCourses = courses.map(c => ({
    ...c,
    teacher_name: c.teacher?.full_name || 'N/A',
    dept_name: c.department?.name || 'N/A',
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Cours</h1>
            <p className="text-gray-400">Créer et gérer les cours</p>
          </div>
          <button
            onClick={() => {
              setEditingCourse(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouveau cours
          </button>
        </div>

        {/* Courses Table */}
        <DataTable
          columns={[
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Nom' },
            { key: 'teacher_name', label: 'Professeur' },
            { key: 'dept_name', label: 'Département' },
          ]}
          data={displayedCourses}
          isLoading={loading}
          onEdit={(course) => {
            setEditingCourse(course);
            setShowModal(true);
          }}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title={editingCourse ? `Modifier ${editingCourse.name}` : 'Nouveau cours'}
          fields={courseFields}
          initialData={editingCourse}
          onSubmit={editingCourse ? handleUpdate : handleCreate}
          onClose={() => {
            setShowModal(false);
            setEditingCourse(null);
          }}
          submitLabel={editingCourse ? 'Modifier' : 'Créer'}
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminCourses;
