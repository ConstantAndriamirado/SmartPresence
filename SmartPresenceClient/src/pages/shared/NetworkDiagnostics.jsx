import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import { API_BASE_URL } from '../../config/api.config';
import axios from 'axios';

const NetworkDiagnostics = () => {
  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const tests = [
    {
      id: 'api_ping',
      label: 'Ping API Backend',
      description: 'Tester la connexion de base',
      fn: async () => {
        const response = await axios.get(`${API_BASE_URL}/users/me`, {
          timeout: 5000,
          headers: { 'Content-Type': 'application/json' }
        });
        return { status: response.status, message: 'Connexion réussie' };
      }
    },
    {
      id: 'api_health',
      label: 'Vérifier l\'accessibilité du serveur',
      description: 'Requête simple sans authentification',
      fn: async () => {
        const response = await axios.options(`${API_BASE_URL}/`, {
          timeout: 5000,
        });
        return { status: response.status, message: 'Serveur accessible' };
      }
    },
    {
      id: 'cors',
      label: 'Vérifier CORS',
      description: 'Tester les en-têtes CORS',
      fn: async () => {
        const response = await axios.get(`${API_BASE_URL}/users/me`, {
          timeout: 5000,
        });
        const corsHeader = response.headers['access-control-allow-origin'];
        return {
          status: response.status,
          message: corsHeader ? `CORS OK: ${corsHeader}` : 'Pas de header CORS',
        };
      }
    },
  ];

  const runTest = async (test) => {
    setTestResults((prev) => ({
      ...prev,
      [test.id]: { status: 'loading', message: 'En cours...' },
    }));

    try {
      const result = await test.fn();
      setTestResults((prev) => ({
        ...prev,
        [test.id]: {
          status: 'success',
          message: result.message,
          statusCode: result.status,
        },
      }));
    } catch (error) {
      let message = error.message;
      if (error.response?.status) {
        message = `HTTP ${error.response.status}: ${error.response.statusText}`;
      } else if (error.code === 'ECONNABORTED') {
        message = 'Timeout: Connexion trop lente ou serveur non accessible';
      } else if (error.code === 'ENOTFOUND') {
        message = 'Erreur DNS: L\'adresse IP n\'est pas accessible';
      }

      setTestResults((prev) => ({
        ...prev,
        [test.id]: {
          status: 'error',
          message,
          errorCode: error.code,
        },
      }));
    }
  };

  const runAllTests = async () => {
    setIsLoading(true);
    for (const test of tests) {
      await runTest(test);
    }
    setIsLoading(false);
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Diagnostic Réseau</h1>
          <p className="text-gray-400">
            Vérifiez votre connexion au serveur backend
          </p>
        </div>

        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Informations</h2>
          <div className="space-y-2 text-gray-300">
            <p><span className="text-gray-500">Appareil:</span> {window.location.hostname}</p>
            <p><span className="text-gray-500">URL API:</span> {API_BASE_URL}</p>
            <p><span className="text-gray-500">User-Agent:</span> {navigator.userAgent}</p>
          </div>
        </Card>

        <Card className="p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white">Tests de Connexion</h2>
            <button
              onClick={runAllTests}
              disabled={isLoading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white rounded-lg transition"
            >
              {isLoading ? 'Test en cours...' : 'Lancer tous les tests'}
            </button>
          </div>

          <div className="space-y-4">
            {tests.map((test) => {
              const result = testResults[test.id];
              const isLoading = result?.status === 'loading';
              const isSuccess = result?.status === 'success';
              const isError = result?.status === 'error';

              return (
                <div key={test.id} className="border border-gray-600 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">{test.label}</h3>
                      <p className="text-sm text-gray-400">{test.description}</p>
                    </div>
                    <button
                      onClick={() => runTest(test)}
                      disabled={isLoading}
                      className="px-3 py-1 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-600 text-sm text-white rounded transition"
                    >
                      {isLoading ? '⏳' : 'Tester'}
                    </button>
                  </div>

                  {result && (
                    <div className={`mt-3 p-3 rounded text-sm ${
                      isSuccess ? 'bg-green-500/20 text-green-300' :
                      isError ? 'bg-red-500/20 text-red-300' :
                      'bg-gray-700/50 text-gray-300'
                    }`}>
                      <p className="font-medium">{isLoading ? '⏳' : isSuccess ? '✅' : isError ? '❌' : ''} {result.message}</p>
                      {result.statusCode && (
                        <p className="text-xs mt-1">Status: {result.statusCode}</p>
                      )}
                      {result.errorCode && (
                        <p className="text-xs mt-1">Code: {result.errorCode}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 bg-blue-500/10 border border-blue-500/20">
          <h3 className="text-lg font-semibold text-blue-300 mb-3">💡 Conseils</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>• Si les tests échouent: vérifiez que le serveur backend est en cours d'exécution</li>
            <li>• Vérifiez que 192.168.137.1:4000 est l'adresse IP correcte de votre PC</li>
            <li>• Sur Android, assurez-vous que le téléphone est sur le même réseau WiFi</li>
            <li>• Vérifiez les pare-feu (Windows Firewall, antivirus, etc.)</li>
            <li>• Essayez de ping 192.168.137.1 depuis le terminal du téléphone</li>
          </ul>
        </Card>
      </div>
    </Layout>
  );
};

export default NetworkDiagnostics;
