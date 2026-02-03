import React, { useState, useEffect } from 'react';
import Card from '../common/Card';
import { validateSessionDates } from '../../utils/validation';
import { useAuth } from '../../hooks/useAuth';

const SessionFormModal = ({ 
  isOpen, 
  title, 
  courses = [], 
  classrooms = [], 
  groups = [],
  onSubmit, 
  onClose, 
  submitLabel = 'Créer', 
  isLoading = false, 
  initialData = null 
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    course_id: '',
    date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '11:00',
    room: '',
    group_id: '',
    is_active: true,
  });
  
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // Pour édition
        const startDate = new Date(initialData.start_time);
        const endDate = new Date(initialData.end_time);
        
        setFormData({
          course_id: initialData.course_id || '',
          date: startDate.toISOString().split('T')[0],
          start_time: startDate.toTimeString().slice(0, 5),
          end_time: endDate.toTimeString().slice(0, 5),
          room: initialData.room || '',
          group: initialData.group || '',
          is_active: initialData.is_active !== false,
        });
      } else {
        // Pour création
        setFormData({
          course_id: '',
          date: new Date().toISOString().split('T')[0],
          start_time: '09:00',
          end_time: '11:00',
          room: '',
          group_id: '',
          is_active: true,
        });
      }
      setErrors({});
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validation des champs obligatoires
    if (!formData.course_id) newErrors.course_id = 'Cours obligatoire';
    if (!formData.date) newErrors.date = 'Date obligatoire';
    if (!formData.start_time) newErrors.start_time = 'Heure de début obligatoire';
    if (!formData.end_time) newErrors.end_time = 'Heure de fin obligatoire';
    if (!formData.room) newErrors.room = 'Salle obligatoire';
    if (!formData.group_id) newErrors.group_id = 'Groupe obligatoire';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Validation des heures
    const startDateTime = `${formData.date}T${formData.start_time}`;
    const endDateTime = `${formData.date}T${formData.end_time}`;
    
    console.log('[FORM DEBUG] Form data:', formData);
    console.log('[FORM DEBUG] startDateTime:', startDateTime);
    console.log('[FORM DEBUG] endDateTime:', endDateTime);
    
    const dateValidation = validateSessionDates(startDateTime, endDateTime);
    if (!dateValidation.valid) {
      setErrors({ dateTime: dateValidation.error });
      return;
    }

    // Créer les dates en gardant l'heure locale
    // new Date() interprète automatiquement comme heure locale
    // et toISOString() la convertit correctement en UTC
    const createLocalDate = (dateStr) => {
      const [datePart, timePart] = dateStr.split('T');
      const [year, month, day] = datePart.split('-').map(Number);
      const [hours, minutes] = timePart.split(':').map(Number);
      
      // Créer une date qui REPRÉSENTE l'heure locale
      const localDate = new Date(year, month - 1, day, hours, minutes, 0);
      
      // toISOString() convertit automatiquement en UTC en tenant compte du fuseau horaire
      const isoString = localDate.toISOString();
      
      console.log('[TIME CONVERSION DEBUG]', {
        input: dateStr,
        localDate: localDate.toLocaleString('fr-FR'),
        isoString: isoString,
        tzOffset: localDate.getTimezoneOffset()
      });
      
      return isoString;
    };

    // Soumettre les données avec dates/heures combinées
    const submitData = {
      course_id: Number(formData.course_id),
      start_time: createLocalDate(startDateTime),
      end_time: createLocalDate(endDateTime),
      room: formData.room,
      group_id: Number(formData.group_id),
      teacher_id: user?.id,
      is_active: formData.is_active,
    };
    
    console.log('[SUBMIT DEBUG] submitData:', submitData);

    await onSubmit(submitData);
  };

  const displayDate = new Date(formData.date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Course Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cours <span className="text-red-500">*</span>
            </label>
            <select
              name="course_id"
              value={formData.course_id}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-indigo-500"
            >
              <option value="">-- Sélectionner un cours --</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
            {errors.course_id && <p className="text-red-400 text-sm mt-1">{errors.course_id}</p>}
          </div>

          {/* Date Display */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Date: {displayDate}
            </label>
            <div className="px-4 py-2 bg-white/5 text-gray-300 border border-white/10 rounded-lg text-sm">
              {formData.date}
            </div>
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Heure de début <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-indigo-500"
              />
              {errors.start_time && <p className="text-red-400 text-sm mt-1">{errors.start_time}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Heure de fin <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-indigo-500"
              />
              {errors.end_time && <p className="text-red-400 text-sm mt-1">{errors.end_time}</p>}
            </div>
          </div>

          {errors.dateTime && (
            <div className="p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-sm">
              {errors.dateTime}
            </div>
          )}

          {/* Room Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Salle <span className="text-red-500">*</span>
            </label>
            <select
              name="room"
              value={formData.room}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-indigo-500"
            >
              <option value="">-- Sélectionner une salle --</option>
              {classrooms.map(classroom => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name} ({classroom.capacity} places)
                </option>
              ))}
            </select>
            {errors.room && <p className="text-red-400 text-sm mt-1">{errors.room}</p>}
          </div>

          {/* Group Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Groupe <span className="text-red-500">*</span>
            </label>
            <select
              name="group_id"
              value={formData.group_id}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-indigo-500"
            >
              <option value="">-- Sélectionner un groupe --</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            {errors.group_id && <p className="text-red-400 text-sm mt-1">{errors.group_id}</p>}
          </div>

          {/* Active Status */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Statut
            </label>
            <select
              name="is_active"
              value={formData.is_active ? 'true' : 'false'}
              onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.value === 'true' }))}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-indigo-500"
            >
              <option value="true">🔴 Actif</option>
              <option value="false">📅 Inactif</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition disabled:opacity-50"
            >
              {isLoading ? 'Chargement...' : submitLabel}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default SessionFormModal;
