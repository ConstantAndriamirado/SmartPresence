import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import QRScanner from '../../components/common/QRScanner';
import Toast from '../../components/common/Toast';
import { attendancesAPI, getErrorMessage } from '../../api';
import { useRef } from 'react';

const ScanQR = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [scanInProgress, setScanInProgress] = useState(true);
  const [loadingStep, setLoadingStep] = useState('');
  const loadingTimeoutRef = useRef(null);

  // Get geolocation
  useEffect(() => {
    if (!navigator.geolocation) {
      setToast({
        type: 'error',
        message: 'La géolocalisation n\'est pas supportée par votre navigateur',
      });
    }
  }, []);

  const handleScanSuccess = async (qrData) => {
    setScanInProgress(false);
    setIsLoading(true);
    setLoadingStep('Connexion au serveur...');

    // Set a timeout to detect if the request is taking too long
    const timeoutId = setTimeout(() => {
      if (isLoading) {
        setLoadingStep('⚠️ Connexion lente... Vérifiez votre connexion réseau (IP: 192.168.137.1:4000)');
      }
    }, 5000);

    loadingTimeoutRef.current = timeoutId;

    try {
      // Parse QR data - format: session_id:qr_token
      // or it could be a full URL, so we need to extract these values
      let sessionId, qrToken;

      setLoadingStep('Décodage du QR code...');

      // Try to parse as JSON first (in case QR contains JSON)
      try {
        const parsed = JSON.parse(qrData);
        sessionId = parsed.session_id || parsed.sessionId;
        // QR code sends qr_code_token, not qr_token
        qrToken = parsed.qr_code_token || parsed.qr_token || parsed.qrToken || qrData;
      } catch {
        // If not JSON, try to parse as session_id:qr_token format
        if (qrData.includes(':')) {
          [sessionId, qrToken] = qrData.split(':');
        } else {
          // Otherwise, treat entire QR as token and we need to validate it first
          qrToken = qrData;
        }
      }

      // Get geolocation if available
      let latitude = null;
      let longitude = null;

      if (navigator.geolocation) {
        setLoadingStep('Récupération de la localisation...');
        await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              latitude = position.coords.latitude;
              longitude = position.coords.longitude;
              resolve();
            },
            () => {
              // Continue even if geolocation fails
              resolve();
            },
            { timeout: 5000 } // 5s timeout for geolocation
          );
        });
      }

      // Mark attendance - server will validate QR token
      // Convert sessionId to number
      const numSessionId = parseInt(sessionId, 10);
      if (isNaN(numSessionId)) {
        throw new Error('Session ID invalide');
      }
      
      setLoadingStep('Envoi de la présence au serveur...');
      
      console.log("=== SENDING ATTENDANCE MARK ===");
      console.log("QR Data:", qrData);
      console.log("Parsed values:", { sessionId, qrToken });
      console.log("Converted sessionId:", numSessionId);
      console.log("Coordinates:", { latitude, longitude });
      console.log("API URL:", window.location.hostname);
      
      const result = await attendancesAPI.mark(numSessionId, {
        status: 'present',
        qr_token: qrToken,
        latitude,
        longitude,
      });

      clearTimeout(loadingTimeoutRef.current);
      console.log("Response:", result);
      setScanResult(result);
      setLoadingStep('');
      setToast({
        type: 'success',
        message: '✅ Présence enregistrée avec succès!',
      });

      // Auto-redirect after 3 seconds
      setTimeout(() => {
        navigate('/student/attendance');
      }, 3000);
    } catch (err) {
      clearTimeout(loadingTimeoutRef.current);
      console.error("==== SCAN ERROR ====");
      console.error("Error object:", err);
      console.error("Error message:", err.message);
      console.error("Error code:", err.code);
      console.error("Error response:", err.response);
      
      const errorMsg = getErrorMessage(err);
      setToast({
        type: 'error',
        message: `Erreur: ${errorMsg}`,
      });
      setLoadingStep('');
      setIsLoading(false);
      setScanInProgress(true);
    }
  };

  const handleScanError = (err) => {
    console.error('Erreur scanner QR:', err);
  };

  const handleRetry = () => {
    setScanResult(null);
    setScanInProgress(true);
    setToast(null);
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Scanner un QR Code</h1>
          <p className="text-gray-400">
            Scannez le code QR affiché par votre professeur pour enregistrer votre présence
          </p>
        </div>

        {scanResult ? (
          <Card className="p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-4">
                <svg
                  className="w-8 h-8 text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Présence enregistrée!</h2>
              <p className="text-gray-400 mb-6">
                Votre présence a été enregistrée avec succès.
              </p>
              <div className="space-y-2 mb-6 text-left bg-white/5 p-4 rounded-lg">
                {scanResult.session_id && (
                  <p className="text-gray-300">
                    <span className="text-gray-500">Session:</span> {scanResult.session_id}
                  </p>
                )}
                {scanResult.status && (
                  <p className="text-gray-300">
                    <span className="text-gray-500">Statut:</span> {scanResult.status}
                  </p>
                )}
                {scanResult.timestamp && (
                  <p className="text-gray-300">
                    <span className="text-gray-500">Heure:</span>{' '}
                    {new Date(scanResult.timestamp).toLocaleString('fr-FR')}
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleRetry}
                  className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-medium transition-colors"
                >
                  Scanner un autre QR
                </button>
                <button
                  onClick={() => navigate('/student/attendance')}
                  className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white font-medium transition-colors"
                >
                  Voir ma présence
                </button>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center gap-4 py-8">
                <div className="inline-flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                </div>
                <p className="text-gray-300 font-medium">{loadingStep || 'Enregistrement de votre présence...'}</p>
                <p className="text-gray-500 text-sm">Veuillez patienter</p>
              </div>
            ) : (
              <>
                {scanInProgress && <QRScanner onScan={handleScanSuccess} onError={handleScanError} />}
              </>
            )}
          </Card>
        )}

        {toast && (
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        )}
      </div>
    </Layout>
  );
};

export default ScanQR;
