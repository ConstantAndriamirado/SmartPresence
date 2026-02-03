import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

const QRScanner = ({ onScan, onError }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    let videoElement = null;
    const startCamera = async () => {
      try {
        setError(null);
        setPermissionDenied(false);
        
        // Check if mediaDevices is available (required for HTTPS or localhost)
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setError('La caméra n\'est pas disponible sur cet appareil. Vérifiez que vous utilisez HTTPS ou localhost.');
          onError?.(new Error('mediaDevices not available'));
          return;
        }
        
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoElement = videoRef.current;
          setIsScanning(true);
        }
      } catch (err) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setPermissionDenied(true);
          setError("Accès à la caméra refusé. Veuillez autoriser l'accès à la caméra dans les paramètres.");
        } else if (err.name === 'NotFoundError') {
          setError('Aucune caméra trouvée sur cet appareil.');
        } else {
          setError('Erreur lors de l\'accès à la caméra: ' + err.message);
        }
        onError?.(err);
        setIsScanning(false);
      }
    };

    startCamera();

    return () => {
      if (videoElement?.srcObject) {
        const tracks = videoElement.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, [onError]);

  useEffect(() => {
    if (!isScanning) return;

    const scanInterval = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        return;
      }

      const context = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code) {
        setIsScanning(false);
        onScan?.(code.data);
      }
    }, 500);

    return () => clearInterval(scanInterval);
  }, [isScanning, onScan]);

  const handleRequestPermission = async () => {
    setIsScanning(false);
    
    // Check if mediaDevices is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('La caméra n\'est pas disponible sur cet appareil. Vérifiez que vous utilisez HTTPS ou localhost.');
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsScanning(true);
        setPermissionDenied(false);
        setError(null);
      }
    } catch {
      setPermissionDenied(true);
      setError("Accès à la caméra refusé. Veuillez autoriser l'accès à la caméra dans les paramètres.");
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
      <div className="relative w-full max-w-md aspect-square bg-black rounded-xl overflow-hidden border-2 border-indigo-500/50">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-red-500/10 p-4">
            <div className="text-red-400 text-center">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="font-medium">{error}</p>
            </div>
            {permissionDenied && (
              <button
                onClick={handleRequestPermission}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-medium transition-colors"
              >
                Réessayer
              </button>
            )}
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
            {isScanning && (
              <>
                <div className="absolute inset-0 border-4 border-indigo-500 rounded-lg"></div>
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse"></div>
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 border-2 border-indigo-500/50 rounded-lg"></div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      <div className="text-center">
        <p className="text-gray-300 font-medium">
          {error ? '✗ Erreur' : isScanning ? '🔍 Positionnez le QR code' : '⏳ Initialisation...'}
        </p>
        <p className="text-gray-500 text-sm mt-2">Tenez votre appareil face au QR code</p>
      </div>
    </div>
  );
};

export default QRScanner;
