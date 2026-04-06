const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "User not authenticated" });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: "Access denied. " + req.user.role + " role cannot perform this action",
        requiredRoles: allowedRoles
      });
    }
    
    next();
  };
};

const isAdmin = checkRole("admin");
const isAdminOrAnalyst = checkRole("admin", "analyst");
const isViewerOrHigher = checkRole("viewer", "analyst", "admin");

module.exports = { checkRole, isAdmin, isAdminOrAnalyst, isViewerOrHigher };
