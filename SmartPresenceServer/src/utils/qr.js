import { randomBytes } from 'crypto';

/**
 * Génère un token QR sécurisé
 * Retourne une chaîne hexadecimale aléatoire de 64 caractères.
 */
export function generateQrToken() {
  return randomBytes(32).toString('hex');
}

/**
 * Vérifie si un token scanné correspond au token stocké en base.
 *
 * @param {string} scannedToken - Token envoyé par l'étudiant via scan du QR
 * @param {string} storedToken  - Token stocké dans la séance (qr_code_token)
 */
export function validateQrToken(scannedToken, storedToken) {
  return scannedToken === storedToken;
}

/**
 * Génère un QR payload pour le frontend
 * À scanner par les étudiants.
 *
 * NOTE : Le frontend utilisera ce payload pour afficher un vrai QR code
 * avec une lib comme `qrcode` ou `react-qr-code`.
 */
export function buildQrPayload(sessionId, token) {
  return {
    session_id: sessionId,
    qr_code_token: token,  // Changed from 'token' to match frontend expectations
    generated_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString()
  };
}
