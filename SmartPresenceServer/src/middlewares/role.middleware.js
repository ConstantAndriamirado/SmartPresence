/**
 * Middleware de rôle
 * Vérifie que l'utilisateur a un rôle autorisé
 * @param {...string} roles - liste des rôles autorisés
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }

    // Log temporaire pour debug
    console.log('[DEBUG authorizeRoles] roles attendus:', roles, '| role reçu:', req.user.role);

    if (!roles.includes(req.user.role)) {
      console.log('[DEBUG authorizeRoles] Accès refusé pour role:', req.user.role);
      return res.status(403).json({ error: 'Accès interdit : rôle insuffisant.' });
    }

    next();
  };
};
