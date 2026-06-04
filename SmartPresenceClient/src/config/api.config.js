// Configuration API Backend
// Sur localhost: utilise localhost
// Sur réseau: utilise l'IP locale

const getAPIConfig = () => {
  const currentHost = window.location.hostname;
  
  // Si on est en localhost/127.0.0.1, utilise localhost
  if (currentHost === 'localhost' || currentHost === '127.0.0.1') {
    return {
      protocol: 'http',
      host: 'localhost',
      port: 4000,
    };
  }
  
  // Sinon, utilise l'IP configurée (pour réseau local)
  return {
    protocol: 'http',
    host: '192.168.137.1',
    port: 4000,
  };
};

const API_CONFIG = getAPIConfig();

// Générer l'URL de base
export const API_BASE_URL = `${API_CONFIG.protocol}://${API_CONFIG.host}:${API_CONFIG.port}/api`;

console.log('API Config:', { host: API_CONFIG.host, port: API_CONFIG.port, url: API_BASE_URL });

// Exporter aussi la config pour modification facile
export default API_CONFIG;

