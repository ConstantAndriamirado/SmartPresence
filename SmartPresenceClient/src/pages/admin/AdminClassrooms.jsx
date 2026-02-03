import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { classroomsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminClassrooms = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState(null);

  useEffect(() => {
    loadClassrooms();
  }, []);

  const loadClassrooms = async () => {
    setLoading(true);
    try {
      const data = await classroomsAPI.all();
      setClassrooms(data);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await classroomsAPI.create(formData);
      setToast({ type: 'success', message: 'Salle créée avec succès' });
      setShowModal(false);
      await loadClassrooms();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await classroomsAPI.update(editingClassroom.id, formData);
      setToast({ type: 'success', message: 'Salle modifiée avec succès' });
      setShowModal(false);
      setEditingClassroom(null);
      await loadClassrooms();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (classroomId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette salle?')) return;
    try {
      await classroomsAPI.delete(classroomId);
      setToast({ type: 'success', message: 'Salle supprimée' });
      await loadClassrooms();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const classroomFields = [
    { name: 'name', label: 'Nom de la salle', required: true },
    { name: 'capacity', label: 'Capacité (optionnel)', type: 'number' },
    { name: 'location', label: 'Localisation (optionnel)', type: 'text' },
    { name: 'description', label: 'Description (optionnel)', type: 'textarea', rows: 3 },
  ];

  const displayedClassrooms = classrooms.map(c => ({
    ...c,
    capacity_display: c.capacity ? `${c.capacity} places` : '—',
    created_at_formatted: new Date(c.created_at).toLocaleDateString('fr-FR'),
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Salles</h1>
            <p className="text-gray-400">Créer, modifier et supprimer les salles de cours</p>
          </div>
          <button
            onClick={() => {
              setEditingClassroom(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouvelle salle
          </button>
        </div>

        {/* Classrooms Table */}
        <DataTable
          columns={[
            { key: 'name', label: 'Nom' },
            { key: 'capacity_display', label: 'Capacité' },
            { key: 'location', label: 'Localisation' },
            { key: 'description', label: 'Description' },
            {
              key: 'created_at_formatted',
              label: 'Date création',
            },
          ]}
          data={displayedClassrooms}
          isLoading={loading}
          onEdit={(classroom) => {
            setEditingClassroom(classroom);
            setShowModal(true);
          }}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title={editingClassroom ? `Modifier ${editingClassroom.name}` : 'Nouvelle salle'}
          fields={classroomFields}
          initialData={editingClassroom}
          onSubmit={editingClassroom ? handleUpdate : handleCreate}
          onClose={() => {
            setShowModal(false);
            setEditingClassroom(null);
          }}
          submitLabel={editingClassroom ? 'Modifier' : 'Créer'}
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminClassrooms;
