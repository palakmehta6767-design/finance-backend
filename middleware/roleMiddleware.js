const { ROLES, PERMISSIONS } = require("../config/roles");
const { AppError } = require("./errorMiddleware");

const getUserRole = (req) => req.user?.role;

const hasPermission = (role, resource, action) => {
  if (!role || !resource || !action) return false;

  const rolePermissions = PERMISSIONS[role];
  if (!rolePermissions) return false;

  const actionsForResource = rolePermissions[resource];
  if (!Array.isArray(actionsForResource)) return false;

  return actionsForResource.includes(action) || actionsForResource.includes("*");
};

const allowRoles = (...allowedRoles) => {
  const normalizedRoles = allowedRoles.map((role) => String(role).toLowerCase());

  return (req, res, next) => {
    const userRole = getUserRole(req);

    if (!userRole) {
      return next(new AppError(401, "Unauthorized: No user role found"));
    }

    if (!normalizedRoles.includes(userRole)) {
      return next(new AppError(403, `Access denied for role: ${userRole}`));
    }

    return next();
  };
};

const authorize = (resource, action) => {
  return (req, res, next) => {
    const userRole = getUserRole(req);

    if (!userRole) {
      return next(new AppError(401, "Unauthorized: No user role found"));
    }

    if (!hasPermission(userRole, resource, action)) {
      return next(new AppError(403, `Access denied: ${userRole} cannot ${action} ${resource}`));
    }

    return next();
  };
};

module.exports = allowRoles;
module.exports.allowRoles = allowRoles;
module.exports.authorize = authorize;
module.exports.hasPermission = hasPermission;
module.exports.ROLES = ROLES;
module.exports.PERMISSIONS = PERMISSIONS;
