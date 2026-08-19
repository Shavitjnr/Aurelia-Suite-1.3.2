export type UserRole = 'Admin' | 'Editor' | 'Viewer';

export const ROLES = {
  ADMIN: 'Admin' as UserRole,
  EDITOR: 'Editor' as UserRole,
  VIEWER: 'Viewer' as UserRole,
};

export interface RolePermissions {
  canViewDashboard: boolean;
  canViewEditorArea: boolean;
  canViewAdminPanel: boolean;
  canViewCalendar: boolean;
  canCreateDrafts: boolean;
  canEditDrafts: boolean;
  canEditOthersDrafts: boolean;
  canDeleteDrafts: boolean;
  canPublishDrafts: boolean;
  canSchedulePosts: boolean;
  canManageUsers: boolean;
  canViewSecurityAudit: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  Admin: {
    canViewDashboard: true,
    canViewEditorArea: false, // Admin cannot create/edit posts in Editor area
    canViewAdminPanel: true,
    canViewCalendar: true,
    canCreateDrafts: false, // Admin CANNOT create posts!
    canEditDrafts: false, // Admin CANNOT edit any posts!
    canEditOthersDrafts: false, // Admin CANNOT edit anyone else's posts!
    canDeleteDrafts: true, // Admin CAN delete posts!
    canPublishDrafts: false, // Admin CANNOT publish posts!
    canSchedulePosts: false, // Admin CANNOT schedule posts!
    canManageUsers: true,
    canViewSecurityAudit: true,
  },
  Editor: {
    canViewDashboard: true,
    canViewEditorArea: true,
    canViewAdminPanel: false,
    canViewCalendar: true,
    canCreateDrafts: true,
    canEditDrafts: true,
    canEditOthersDrafts: false, // Editors can ONLY edit their own posts!
    canDeleteDrafts: false, // Editors cannot delete posts!
    canPublishDrafts: true,
    canSchedulePosts: true, // Editors can schedule their own posts!
    canManageUsers: false,
    canViewSecurityAudit: false,
  },
  Viewer: {
    canViewDashboard: true,
    canViewEditorArea: false,
    canViewAdminPanel: false,
    canViewCalendar: true, // Read-only mode
    canCreateDrafts: false,
    canEditDrafts: false,
    canEditOthersDrafts: false,
    canDeleteDrafts: false,
    canPublishDrafts: false,
    canSchedulePosts: false,
    canManageUsers: false,
    canViewSecurityAudit: false,
  },
};
