// Configuration API Backend
const API_CONFIG = {
  protocol: 'http',
  host: '192.168.137.1',
  port: 4000,
};

// Générer l'URL de base
export const API_BASE_URL = `${API_CONFIG.protocol}://${API_CONFIG.host}:${API_CONFIG.port}/api`;

// Exporter aussi la config pour modification facile
export default API_CONFIG;
