// Utilitaires de validation pour formulaires
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[\d\s\-+()]{8,}$/;
  return phoneRegex.test(phone);
};

export const validatePassword = (password) => {
  // Au moins 8 caractères, 1 majuscule, 1 minuscule, 1 chiffre
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

export const validateTimeFormat = (time) => {
  const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

export const validateDateFormat = (date) => {
  return !isNaN(new Date(date).getTime());
};

export const isTimeAfter = (startTime, endTime) => {
  const start = new Date(`2024-01-01T${startTime}`);
  const end = new Date(`2024-01-01T${endTime}`);
  return end > start;
};

export const isDateTimeInFuture = (dateTime) => {
  return new Date(dateTime) > new Date();
};

export const formatDateForAPI = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

export const combineDateAndTime = (date, time) => {
  return new Date(`${date}T${time}`).toISOString();
};

export const validateSessionDates = (startDateTime, endDateTime) => {
  // Parse les strings au format ISO local (YYYY-MM-DDTHH:mm)
  // et crée les dates avec le fuseau horaire local
  const parseLocalDateTime = (dateStr) => {
    const [datePart, timePart] = dateStr.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes] = timePart.split(':').map(Number);
    return new Date(year, month - 1, day, hours, minutes, 0);
  };

  const start = parseLocalDateTime(startDateTime);
  const end = parseLocalDateTime(endDateTime);
  
  // DEBUG LOGGING
  console.log('[VALIDATION DEBUG]');
  console.log('startDateTime input:', startDateTime);
  console.log('endDateTime input:', endDateTime);
  console.log('start parsed:', start, '→', start.toLocaleString('fr-FR'));
  console.log('end parsed:', end, '→', end.toLocaleString('fr-FR'));
  console.log('end > start?', end > start);
  console.log('start < now?', start < new Date());
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, error: 'Format de date invalide' };
  }
  
  if (end <= start) {
    return { valid: false, error: `L'heure de fin doit être après l'heure de début (Début: ${start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}, Fin: ${end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})` };
  }
  
  if (start < new Date()) {
    return { valid: false, error: 'La session ne peut pas commencer dans le passé' };
  }
  
  return { valid: true };
};
