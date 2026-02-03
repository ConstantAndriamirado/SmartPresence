import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Toast from '../../components/common/Toast';
import { sessionsAPI, attendancesAPI, getErrorMessage } from '../../api';

const SessionQR = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  const [session, setSession] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [presentCount, setPresentCount] = useState(0);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const sessionData = await sessionsAPI.getById(sessionId);
        setSession(sessionData);

        // Calculate time remaining
        const endTime = new Date(sessionData.end_time);
        const now = new Date();
        const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
        setTimeRemaining(remaining);

        // Try to generate/get QR
        try {
          const qr = await sessionsAPI.generateQR(sessionId);
          setQrData(qr);
        } catch (qrErr) {
          console.error("Erreur lors de la génération du QR code : ", qrErr);
          // QR will be generated when students start scanning
        }
      } catch (err) {
        const errorMsg = getErrorMessage(err);
        setToast({ type: 'error', message: `Erreur: ${errorMsg}` });
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
    // start polling present count
    const poll = setInterval(async () => {
      try {
        const list = await attendancesAPI.bySession(sessionId);
        const present = (list || []).filter(a => a.status === 'present' || a.status === 'late').length;
        setPresentCount(present);
      } catch (err) {
        console.log('Erreur lors de la récupération du nombre de présents : ', err);
        // ignore
      }
    }, 5000);

    return () => clearInterval(poll);
  }, [sessionId]);

  // Countdown timer
  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      const endTime = new Date(session.end_time);
      const now = new Date();
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
      setTimeRemaining(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        setToast({ type: 'warning', message: 'La session est terminée' });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [session]);

  // Generate QR code URL
  const qrContent = qrData?.qr_code_token || `session_${sessionId}`;
  const qrPayload = JSON.stringify({ session_id: sessionId, qr_code_token: qrContent });
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrPayload)}`;

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  const toggleFullscreen = async () => {
    try {
      const elem = document.getElementById('qr-container');
      if (!isFullscreen) {
        if (elem.requestFullscreen) await elem.requestFullscreen();
        else if (elem.webkitRequestFullscreen) await elem.webkitRequestFullscreen();
        setIsFullscreen(true);
      } else {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.webkitFullscreenElement) await document.webkitExitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
        console.error('Erreur lors du changement de mode plein écran : ', err);
      setToast({ type: 'error', message: "Le mode plein écran n'est pas disponible" });
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  if (isLoading) {
    return (
      <Layout>
        <Card className="p-8 text-center">
          <div className="inline-flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-300 mt-4">Chargement de la session...</p>
        </Card>
      </Layout>
    );
  }

  if (!session) {
    return (
      <Layout>
        <Card className="p-8 text-center">
          <p className="text-red-400">Session non trouvée</p>
        </Card>
      </Layout>
    );
  }

  if (isFullscreen) {
    return (
      <div id="qr-container" className="fixed inset-0 bg-black flex flex-col items-center justify-center gap-8 p-8 z-50">
        <div className={`text-5xl font-bold font-mono ${timeRemaining && timeRemaining < 300 ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
          {formatTime(timeRemaining || 0)}
        </div>

        <div className="bg-white p-8 rounded-lg shadow-2xl">
          <img src={qrImageUrl} alt="QR Code" className="w-96 h-96" />
        </div>

        <div className="text-center">
          <p className="text-3xl font-bold text-white">{session.course?.name}</p>
          <p className="text-xl text-gray-300 mt-2">Code QR pour la présence</p>
        </div>

        <button onClick={toggleFullscreen} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition text-lg">
          ⛔ Quitter le plein écran (Échap)
        </button>

        <p className="text-gray-400 text-sm">Appuyez sur Échap pour quitter</p>
      </div>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto flex flex-col gap-8 pb-8">
        <div className="bg-gray-900/50 backdrop-blur border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">{session.course?.name}</h2>
              <p className="text-gray-400">{session.room || 'En ligne'}</p>
            </div>
            <div className="flex flex-col items-end">
              <div className={`text-sm text-gray-300 mb-2`}>Présents: <span className="font-bold text-green-300">{presentCount}</span></div>
              <div className={`text-4xl font-bold font-mono ${timeRemaining && timeRemaining < 300 ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
                {formatTime(timeRemaining || 0)}
              </div>
            </div>
          </div>
        </div>

        <Card className="p-8 flex flex-col items-center gap-6">
          <div className="bg-white p-8 rounded-lg shadow-xl">
            <img src={qrImageUrl} alt="QR Code" className="w-80 h-80" />
          </div>

          <div className="text-center">
            <p className="text-xl font-semibold text-white mb-2">Code QR pour la présence</p>
            <p className="text-gray-400">Les étudiants scannent ce code</p>
          </div>

          <button onClick={toggleFullscreen} className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6v12h12v-4m4-8V8m0 0h-4m4 0l-6 6" />
            </svg>
            Mode plein écran
          </button>
        </Card>

        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate(`/teacher/sessions/${sessionId}/attendances`)} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition">
            Voir les présences
          </button>
          <button onClick={() => navigate(`/teacher/courses/${session.course_id}/sessions`)} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition">
            Retour
          </button>
        </div>

        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    </Layout>
  );
};

export default SessionQR;
