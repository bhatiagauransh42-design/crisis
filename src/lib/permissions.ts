export const Roles = {
  ADMIN: 'admin',
  COORDINATOR: 'coordinator',
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

export const Permissions = {
  // Case Access
  'cases:create': [Roles.ADMIN, Roles.COORDINATOR],
  'cases:read': [Roles.ADMIN, Roles.COORDINATOR],
  'cases:update': [Roles.ADMIN, Roles.COORDINATOR],
  'cases:close': [Roles.ADMIN],
  'cases:delete': [Roles.ADMIN],

  // Clinical / Intervention updates
  'interventions:create': [Roles.ADMIN, Roles.COORDINATOR],
  'progress:create': [Roles.ADMIN, Roles.COORDINATOR],
  'followups:create': [Roles.ADMIN, Roles.COORDINATOR],
  'followups:complete': [Roles.ADMIN, Roles.COORDINATOR],

  // Administrative
  'coordinators:manage': [Roles.ADMIN],
  'users:manage': [Roles.ADMIN],
  'audit:read': [Roles.ADMIN],
  'system:settings': [Roles.ADMIN],
} as const;

export type Permission = keyof typeof Permissions;

export function hasPermission(role: string, permission: Permission): boolean {
  const allowed = Permissions[permission];
  return (allowed as readonly string[]).includes(role);
}

