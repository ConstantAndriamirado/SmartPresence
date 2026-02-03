import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { departmentsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const data = await departmentsAPI.all();
      setDepartments(data);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await departmentsAPI.create(formData);
      setToast({ type: 'success', message: 'Département créé avec succès' });
      setShowModal(false);
      await loadDepartments();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await departmentsAPI.update(editingDept.id, formData);
      setToast({ type: 'success', message: 'Département modifié avec succès' });
      setShowModal(false);
      setEditingDept(null);
      await loadDepartments();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (deptId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce département?')) return;
    try {
      await departmentsAPI.delete(deptId);
      setToast({ type: 'success', message: 'Département supprimé' });
      await loadDepartments();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const deptFields = [
    { name: 'name', label: 'Nom du département', required: true },
    { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Départements</h1>
            <p className="text-gray-400">Créer et gérer les départements</p>
          </div>
          <button
            onClick={() => {
              setEditingDept(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouveau département
          </button>
        </div>

        {/* Departments Table */}
        <DataTable
          columns={[
            { key: 'name', label: 'Nom' },
            { key: 'description', label: 'Description' },
          ]}
          data={departments}
          isLoading={loading}
          onEdit={(dept) => {
            setEditingDept(dept);
            setShowModal(true);
          }}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title={editingDept ? `Modifier ${editingDept.name}` : 'Nouveau département'}
          fields={deptFields}
          initialData={editingDept}
          onSubmit={editingDept ? handleUpdate : handleCreate}
          onClose={() => {
            setShowModal(false);
            setEditingDept(null);
          }}
          submitLabel={editingDept ? 'Modifier' : 'Créer'}
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminDepartments;
