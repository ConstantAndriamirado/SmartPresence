import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { sessionsAPI, classroomsAPI, groupsAPI, getErrorMessage } from '../../api';

const CreateSession = () => {
  const navigate = useNavigate();
  const { courseId: courseIdParam } = useParams();
  const searchParams = new URLSearchParams(window.location.search);
  const courseId = courseIdParam || searchParams.get('courseId');

  const [formData, setFormData] = useState({
    course_id: courseId || '',
    date: new Date().toISOString().split('T')[0], // Date d'aujourd'hui
    start_time: '09:00',
    end_time: '11:00',
    room: '',
    group: '',
  });

  const [classrooms, setClassrooms] = useState([]);
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadClassrooms();
    loadGroups();
  }, []);

  const loadClassrooms = async () => {
    try {
      const data = await classroomsAPI.all();
      setClassrooms(data);
    } catch (err) {
      console.error('Erreur chargement salles:', err);
      setToast({ type: 'warning', message: 'Impossible de charger les salles' });
    }
  };

  const loadGroups = async () => {
    try {
      const data = await groupsAPI.all();
      setGroups(data || []);
    } catch (err) {
      console.error('Erreur chargement groupes:', err);
      setToast({ type: 'warning', message: 'Impossible de charger les groupes' });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validations
      if (!formData.course_id) {
        throw new Error('Veuillez sélectionner un cours');
      }
      if (!formData.date) {
        throw new Error('La date est obligatoire');
      }
      if (!formData.start_time) {
        throw new Error('L\'heure de début est obligatoire');
      }
      if (!formData.end_time) {
        throw new Error('L\'heure de fin est obligatoire');
      }
      if (!formData.room) {
        throw new Error('Veuillez sélectionner une salle');
      }
      if (!formData.group) {
        throw new Error('Veuillez sélectionner un groupe');
      }

      // Combiner date et heure
      const startTime = new Date(`${formData.date}T${formData.start_time}`);
      const endTime = new Date(`${formData.date}T${formData.end_time}`);

      // Vérification dates
      if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
        throw new Error('Format de date ou heure invalide');
      }

      if (endTime <= startTime) {
        throw new Error('L\'heure de fin doit être après l\'heure de début');
      }

      // Vérifier que l'heure de début n'est pas dans le passé
      if (startTime < new Date()) {
        throw new Error('La session ne peut pas commencer dans le passé');
      }

      // Créer la session
      const result = await sessionsAPI.create({
        course_id: Number(formData.course_id),
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        room: formData.room,
        group: formData.group || null,
      });

      setToast({
        type: 'success',
        message: '✅ Session créée avec succès!',
      });

      // Redirection
      setTimeout(() => {
        navigate(`/teacher/sessions/${result.id}`);
      }, 1500);
    } catch (err) {
      const errorMsg = err.message || getErrorMessage(err);
      setToast({
        type: 'error',
        message: `Erreur: ${errorMsg}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Format date pour affichage
  const displayDate = new Date(formData.date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Créer une session</h1>
          <p className="text-gray-400">Configurez une nouvelle session de cours</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Course Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Cours *
              </label>
              <input
                type="hidden"
                name="course_id"
                value={formData.course_id}
              />
              {courseId && (
                <p className="text-gray-400 text-sm">ID Cours: {courseId}</p>
              )}
            </div>

            {/* Date Display (read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Date: {displayDate}
              </label>
              <div className="px-4 py-2 bg-white/5 text-gray-300 border border-white/10 rounded-lg">
                Aujourd'hui ({formData.date})
              </div>
            </div>

            {/* Time Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Heure de début *
                </label>
                <input
                  type="time"
                  name="start_time"
                  value={formData.start_time}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Heure de fin *
                </label>
                <input
                  type="time"
                  name="end_time"
                  value={formData.end_time}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Room and Group */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Salle *
                </label>
                <select
                  name="room"
                  value={formData.room}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Sélectionner une salle --</option>
                  {classrooms.map(cl => (
                    <option key={cl.id} value={cl.id}>
                      {cl.name} ({cl.capacity} places)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Groupe <span className="text-red-500">*</span>
                </label>
                <select
                  name="group"
                  value={formData.group}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Sélectionner un groupe --</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.name}>{g.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
              >
                {isLoading ? 'Création...' : 'Créer la session'}
              </button>
            </div>
          </form>
        </Card>

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default CreateSession;
