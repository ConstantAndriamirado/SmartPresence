import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { usersAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [roleFilter, setRoleFilter] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (roleFilter) {
        data = await usersAPI.byRole(roleFilter);
      } else {
        data = await usersAPI.all();
      }
      setUsers(data);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [roleFilter, loadUsers]);

  const handleCreate = async (formData) => {
    try {
      await usersAPI.create(formData);
      setToast({ type: 'success', message: 'Utilisateur créé avec succès' });
      setShowModal(false);
      await loadUsers();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await usersAPI.update(editingUser.id, formData);
      setToast({ type: 'success', message: 'Utilisateur modifié avec succès' });
      setShowModal(false);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) return;
    try {
      await usersAPI.delete(userId);
      setToast({ type: 'success', message: 'Utilisateur supprimé' });
      await loadUsers();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const userFields = [
    { name: 'full_name', label: 'Nom complet', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'password', label: 'Mot de passe', type: 'password', required: !editingUser },
    {
      name: 'role',
      label: 'Rôle',
      type: 'select',
      required: true,
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Professeur', value: 'teacher' },
        { label: 'Étudiant', value: 'student' },
      ],
    },
    { name: 'department_id', label: 'Département (optionnel)', type: 'text' },
  ];

  const filteredUsers = roleFilter ? users : users;
  const displayedUsers = filteredUsers.map(u => {
    let studentDisplay = '';
    if (u.role === 'student' && u.student_number) {
      const genderSuffix = u.gender && u.gender.toUpperCase() === 'F' ? 'F' : 'H';
      studentDisplay = ` - ${u.student_number} ${genderSuffix}`;
    }
    return {
      ...u,
      role_label: u.role === 'admin' ? '🛡️ Admin' : u.role === 'teacher' ? '👨‍🏫 Prof' : '👨‍🎓 Étudiant',
      full_name: `${u.full_name}${studentDisplay}`,
    };
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Gestion des Utilisateurs</h1>
            <p className="text-gray-400">Créer, modifier et supprimer des utilisateurs</p>
          </div>
          <button
            onClick={() => {
              setEditingUser(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouvel utilisateur
          </button>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm text-gray-400 mb-2 block">Filtrer par rôle</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg"
              >
                <option value="">Tous les rôles</option>
                <option value="admin">Administrateur</option>
                <option value="teacher">Professeur</option>
                <option value="student">Étudiant</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <DataTable
          columns={[
            { key: 'full_name', label: 'Nom' },
            { key: 'email', label: 'Email' },
            { key: 'role_label', label: 'Rôle' },
            {
              key: 'created_at',
              label: 'Date création',
              render: (date) => new Date(date).toLocaleDateString('fr-FR'),
            },
          ]}
          data={displayedUsers}
          isLoading={loading}
          onEdit={(user) => {
            setEditingUser(user);
            setShowModal(true);
          }}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title={editingUser ? `Modifier ${editingUser.full_name}` : 'Nouvel utilisateur'}
          fields={userFields}
          initialData={editingUser}
          onSubmit={editingUser ? handleUpdate : handleCreate}
          onClose={() => {
            setShowModal(false);
            setEditingUser(null);
          }}
          submitLabel={editingUser ? 'Modifier' : 'Créer'}
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminUsers;
