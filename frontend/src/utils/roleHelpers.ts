import { User, Role, UserRole } from '../app-types/auth';

/**
 * Helper functions for working with user roles
 */

const ROLE_ALIASES: Record<string, UserRole> = {
  admin: UserRole.ADMIN,
  administrator: UserRole.ADMIN,

  moderator: UserRole.MODERATOR,
  mod: UserRole.MODERATOR,

  bch: UserRole.BCH,
  secretary: UserRole.BCH,

  member: UserRole.MEMBER,
};

export const normalizeRoleName = (roleName?: string | null): string => {
  if (!roleName) return '';
  const normalized = roleName.trim().toLowerCase();
  return ROLE_ALIASES[normalized] ?? normalized;
};

/**
 * Get primary role from user's roles array
 * Returns the first role or undefined
 */
export const getPrimaryRole = (user: User | null): string | undefined => {
  if (!user?.roles || user.roles.length === 0) return undefined;
  return normalizeRoleName(user.roles[0].roleName);
};

/**
 * Get all role names from user
 */
export const getAllRoles = (user: User | null): string[] => {
  if (!user?.roles || user.roles.length === 0) return [];
  return user.roles.map((role) => normalizeRoleName(role.roleName));
};

/**
 * Check if user has specific role
 */
export const hasRole = (user: User | null, roleName: string): boolean => {
  if (!user?.roles || user.roles.length === 0) return false;
  const targetRole = normalizeRoleName(roleName);

  return user.roles.some((role) => normalizeRoleName(role.roleName) === targetRole);
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (user: User | null, roleNames: string[]): boolean => {
  if (!user?.roles || user.roles.length === 0) return false;
  const targetRoles = roleNames.map((r) => normalizeRoleName(r));

  return user.roles.some((role) => targetRoles.includes(normalizeRoleName(role.roleName)));
};

/**
 * Check if user has all of the specified roles
 */
export const hasAllRoles = (user: User | null, roleNames: string[]): boolean => {
  if (!user?.roles || user.roles.length === 0) return false;

  return roleNames.every((roleName) => hasRole(user, roleName));
};

/**
 * Check if user is admin
 */
export const isAdmin = (user: User | null): boolean => {
  return hasRole(user, UserRole.ADMIN);
};

/**
 * Check if user is moderator
 */
export const isModerator = (user: User | null): boolean => {
  return hasRole(user, UserRole.MODERATOR);
};

/**
 * Check if user is BCH (Ban Chấp hành)
 */
export const isBCH = (user: User | null): boolean => {
  return hasRole(user, UserRole.BCH);
};

/**
 * Check if user is regular member
 */
export const isMember = (user: User | null): boolean => {
  return hasRole(user, UserRole.MEMBER);
};

/**
 * Check if user can perform admin actions
 * Admin, Moderator, and BCH can perform admin actions
 */
export const canPerformAdminActions = (user: User | null): boolean => {
  return hasAnyRole(user, [UserRole.ADMIN, UserRole.MODERATOR, UserRole.BCH]);
};

/**
 * Check if user can access admin area
 * Admin, Moderator, and BCH can access admin routes
 * Alias for canPerformAdminActions
 */
export const canAccessAdminArea = (user: User | null): boolean => {
  return canPerformAdminActions(user);
};

/**
 * Get role description
 */
export const getRoleDescription = (user: User | null, roleName: string): string | undefined => {
  if (!user?.roles || user.roles.length === 0) return undefined;
  const targetRole = normalizeRoleName(roleName);

  const role = user.roles.find((r) => normalizeRoleName(r.roleName) === targetRole);
  return role?.roleDescription;
};

/**
 * Get highest priority role
 * Priority: Admin > BCH > Moderator > Member
 */
export const getHighestPriorityRole = (user: User | null): Role | undefined => {
  if (!user?.roles || user.roles.length === 0) return undefined;

  const rolePriority: Record<string, number> = {
    [normalizeRoleName(UserRole.ADMIN)]: 4,
    [normalizeRoleName(UserRole.BCH)]: 3,
    [normalizeRoleName(UserRole.MODERATOR)]: 2,
    [normalizeRoleName(UserRole.MEMBER)]: 1,
  };

  return user.roles.reduce((highest, current) => {
    const currentPriority = rolePriority[normalizeRoleName(current.roleName)] || 0;
    const highestPriority = rolePriority[normalizeRoleName(highest.roleName)] || 0;
    return currentPriority > highestPriority ? current : highest;
  }, user.roles[0]);
};

/**
 * Format roles for display
 */
export const formatRolesForDisplay = (user: User | null): string => {
  if (!user?.roles || user.roles.length === 0) return 'Không có vai trò';

  return user.roles
    .map((role) => normalizeRoleName(role.roleName))
    .map((role) => {
      if (role === normalizeRoleName(UserRole.ADMIN)) return 'Admin';
      if (role === normalizeRoleName(UserRole.BCH)) return 'BCH';
      if (role === normalizeRoleName(UserRole.MODERATOR)) return 'Moderator';
      if (role === normalizeRoleName(UserRole.MEMBER)) return 'Member';
      return role;
    })
    .join(', ');
};

export default {
  normalizeRoleName,
  getPrimaryRole,
  getAllRoles,
  hasRole,
  hasAnyRole,
  hasAllRoles,
  isAdmin,
  isModerator,
  isBCH,
  isMember,
  canPerformAdminActions,
  canAccessAdminArea,
  getRoleDescription,
  getHighestPriorityRole,
  formatRolesForDisplay,
};