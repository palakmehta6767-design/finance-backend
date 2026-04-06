const ROLES = Object.freeze({
  VIEWER: "viewer",
  ANALYST: "analyst",
  ADMIN: "admin"
});

const PERMISSIONS = Object.freeze({
  [ROLES.VIEWER]: Object.freeze({
    transactions: Object.freeze(["read"]),
    dashboard: Object.freeze([]),
    users: Object.freeze([])
  }),
  [ROLES.ANALYST]: Object.freeze({
    transactions: Object.freeze(["read"]),
    dashboard: Object.freeze(["read"]),
    users: Object.freeze([])
  }),
  [ROLES.ADMIN]: Object.freeze({
    transactions: Object.freeze(["read", "create", "update", "delete"]),
    dashboard: Object.freeze(["read"]),
    users: Object.freeze(["read", "updateRole", "updateStatus", "manage"])
  })
});


export { ROLES, PERMISSIONS };

export default {
  ROLES,
  PERMISSIONS
};
