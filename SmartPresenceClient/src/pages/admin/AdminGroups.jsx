import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { groupsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    setLoading(true);
    try {
      const data = await groupsAPI.all();
      setGroups(data);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await groupsAPI.create(formData);
      setToast({ type: 'success', message: 'Groupe créé avec succès' });
      setShowModal(false);
      await loadGroups();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await groupsAPI.update(editingGroup.id, formData);
      setToast({ type: 'success', message: 'Groupe modifié avec succès' });
      setShowModal(false);
      setEditingGroup(null);
      await loadGroups();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (groupId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce groupe?')) return;
    try {
      await groupsAPI.delete(groupId);
      setToast({ type: 'success', message: 'Groupe supprimé' });
      await loadGroups();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const groupFields = [
    { name: 'name', label: 'Nom du groupe', required: true },
    { name: 'description', label: 'Description (optionnel)', type: 'textarea', rows: 3 },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Groupes</h1>
            <p className="text-gray-400">Créer, modifier et supprimer les groupes</p>
          </div>
          <button
            onClick={() => {
              setEditingGroup(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouveau groupe
          </button>
        </div>

        {/* Groups Table */}
        <DataTable
          columns={[
            { key: 'name', label: 'Nom' },
            { key: 'description', label: 'Description' },
            { key: 'created_at', label: 'Date création' },
          ]}
          data={groups}
          isLoading={loading}
          onEdit={(g) => { setEditingGroup(g); setShowModal(true); }}
          onDelete={handleDelete}
        />

        <FormModal
          isOpen={showModal}
          title={editingGroup ? `Modifier ${editingGroup.name}` : 'Nouveau groupe'}
          fields={groupFields}
          initialData={editingGroup}
          onSubmit={editingGroup ? handleUpdate : handleCreate}
          onClose={() => { setShowModal(false); setEditingGroup(null); }}
          submitLabel={editingGroup ? 'Modifier' : 'Créer'}
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminGroups;
