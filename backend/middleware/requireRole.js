// backend/middleware/requireRole.js
// Middleware to enforce user role (caregiver or pediatrician)

module.exports = function requireRole(role) {
  return function (req, res, next) {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ error: 'Unauthorized', message: 'User not authenticated' });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Forbidden', message: `Requires ${role} role` });
    }
    next();
  };
};
