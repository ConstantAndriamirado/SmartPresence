/**
 * Utilitaires pour le statut des sessions
 */

/**
 * Calcule le statut d'une session en fonction de l'heure actuelle
 * @param {Date} startTime - Heure de début
 * @param {Date} endTime - Heure de fin
 * @returns {string} 'upcoming' | 'active' | 'completed'
 */
export function getSessionStatus(startTime, endTime) {
  const now = new Date();
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (now < start) {
    return 'upcoming';
  } else if (now >= start && now <= end) {
    return 'active';
  } else {
    return 'completed';
  }
}

/**
 * Formate le statut pour l'affichage
 */
export function getStatusLabel(status) {
  const labels = {
    upcoming: '📅 À venir',
    active: '🔴 En cours',
    completed: '✅ Terminée'
  };
  return labels[status] || status;
}

/**
 * Retourne la couleur Tailwind pour le statut
 */
export function getStatusColor(status) {
  const colors = {
    upcoming: 'bg-blue-500/20 text-blue-300',
    active: 'bg-green-500/20 text-green-300',
    completed: 'bg-gray-500/20 text-gray-300'
  };
  return colors[status] || 'bg-gray-500/20 text-gray-300';
}
