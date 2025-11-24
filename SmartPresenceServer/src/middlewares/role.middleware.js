/**
 
 * @param {...string} roles - liste des rôles autorisés
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }


    const userRole = String(req.user.role || '').toLowerCase();
    const allowed = roles.map(r => String(r).toLowerCase());

    if (!allowed.includes(userRole)) {
      console.log('[DEBUG authorizeRoles] Accès refusé - rôle reçu:', req.user.role, 'attendus:', roles);
      return res.status(403).json({ error: 'Accès interdit : rôle insuffisant.' });
    }

    next();
  };
};
