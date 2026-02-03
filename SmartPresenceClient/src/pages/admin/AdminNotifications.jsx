import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import DataTable from '../../components/admin/DataTable';
import FormModal from '../../components/admin/FormModal';
import Toast from '../../components/common/Toast';
import { notificationsAPI, getErrorMessage } from '../../api';
import { Plus } from 'lucide-react';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    loadNotifications();
  }, [typeFilter, loadNotifications]);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationsAPI.all();
      let filtered = data;
      
      if (typeFilter) {
        filtered = data.filter(n => n.type === typeFilter);
      }
      
      setNotifications(filtered);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  const handleDelete = async (notifId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette notification?')) return;
    try {
      await notificationsAPI.delete(notifId);
      setToast({ type: 'success', message: 'Notification supprimée' });
      await loadNotifications();
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'alert': return '🔴';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      case 'success': return '✓';
      default: return '🔔';
    }
  };

  const notificationFields = [
    { name: 'title', label: 'Titre', required: true },
    { name: 'message', label: 'Message', type: 'textarea', rows: 3, required: true },
    {
      name: 'type',
      label: 'Type',
      type: 'select',
      required: true,
      options: [
        { label: 'Alerte', value: 'alert' },
        { label: 'Avertissement', value: 'warning' },
        { label: 'Information', value: 'info' },
        { label: 'Succès', value: 'success' },
      ],
    },
  ];

  const displayedNotifications = notifications.map(n => ({
    ...n,
    type_icon: getIcon(n.type),
    type_label: n.type === 'alert' ? '🔴 Alerte' : n.type === 'warning' ? '⚠️ Avertissement' : n.type === 'success' ? '✓ Succès' : 'ℹ️ Info',
    read_label: n.is_read ? '✓ Lu' : '📬 Non lu',
    created_at_formatted: new Date(n.created_at).toLocaleString('fr-FR'),
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Notifications Système</h1>
            <p className="text-gray-400">Alertes et notifications du système</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Nouvelle notification
          </button>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm text-gray-400 mb-2 block">Filtrer par type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg"
              >
                <option value="">Tous les types</option>
                <option value="alert">Alerte</option>
                <option value="warning">Avertissement</option>
                <option value="info">Information</option>
                <option value="success">Succès</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Notifications Table */}
        <DataTable
          columns={[
            { key: 'title', label: 'Titre' },
            { key: 'message', label: 'Message' },
            { key: 'type_label', label: 'Type' },
            { key: 'read_label', label: 'État' },
            {
              key: 'created_at_formatted',
              label: 'Date',
            },
          ]}
          data={displayedNotifications}
          isLoading={loading}
          onDelete={handleDelete}
        />

        {/* Form Modal */}
        <FormModal
          isOpen={showModal}
          title="Nouvelle notification"
          fields={notificationFields}
          onSubmit={async (formData) => {
            try {
              await notificationsAPI.create(formData);
              setToast({ type: 'success', message: 'Notification créée avec succès' });
              setShowModal(false);
              await loadNotifications();
            } catch (err) {
              const errorMsg = getErrorMessage(err);
              setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
            }
          }}
          onClose={() => setShowModal(false)}
          submitLabel="Créer"
        />

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default AdminNotifications;

