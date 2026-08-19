import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { User, StorageType, DecodedJWT } from '../types/auth';
import type { UserRole, RolePermissions } from '../routes/roles';
import { ROLE_PERMISSIONS } from '../routes/roles';
import { parseJWT } from '../utils/jwtUtils';
import { fetchTokenFromStorage, getStoragePreference, persistToken, removeTokenFromStorage } from '../utils/storageUtils';
import { authService } from '../api/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  decodedJWT: DecodedJWT | null;
  role: UserRole | null;
  storageType: StorageType;
  isAuthenticated: boolean;
  login: (email: string, pass: string, storage: StorageType) => Promise<void>;
  quickLogin: (email: string, storage?: StorageType) => Promise<void>;
  logout: () => void;
  setStorageType: (type: StorageType) => void;
  permissions: RolePermissions;
  hasPermission: (permission: keyof RolePermissions) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(fetchTokenFromStorage());
  const [storageType, setStorageTypeState] = useState<StorageType>(getStoragePreference());

  const decodedJWT = useMemo(() => {
    if (!token) return null;
    const decoded = parseJWT(token);
    if (decoded?.isExpired) {
      removeTokenFromStorage();
      return null;
    }
    return decoded;
  }, [token]);

  const user = useMemo<User | null>(() => {
    if (!decodedJWT || decodedJWT.isExpired) return null;
    return {
      id: decodedJWT.payload.sub,
      name: decodedJWT.payload.name,
      username: decodedJWT.payload.name.toLowerCase().replace(/\s+/g, '_'),
      email: decodedJWT.payload.email,
      role: decodedJWT.payload.role,
      avatar: decodedJWT.payload.avatar || '👤',
    };
  }, [decodedJWT]);

  const role = user?.role || null;
  const isAuthenticated = Boolean(user && decodedJWT && !decodedJWT.isExpired);

  useEffect(() => {
    const current = fetchTokenFromStorage();
    if (current !== token) {
      setToken(current);
    }
  }, []);

  const login = async (email: string, pass: string, storage: StorageType) => {
    const res = await authService.login(email, pass, storage);
    setStorageTypeState(storage);
    setToken(res.token);
  };

  const quickLogin = async (email: string, storage: StorageType = 'localStorage') => {
    const res = await authService.quickLogin(email, storage);
    setStorageTypeState(storage);
    setToken(res.token);
  };

  const logout = () => {
    authService.logout();
    setToken(null);
  };

  const setStorageType = (type: StorageType) => {
    setStorageTypeState(type);
    if (token) {
      persistToken(token, type);
    }
  };

  const permissions = useMemo<RolePermissions>(() => {
    if (!role) {
      return {
        canViewDashboard: false,
        canViewEditorArea: false,
        canViewAdminPanel: false,
        canViewCalendar: false,
        canCreateDrafts: false,
        canEditDrafts: false,
        canEditOthersDrafts: false,
        canDeleteDrafts: false,
        canPublishDrafts: false,
        canSchedulePosts: false,
        canManageUsers: false,
        canViewSecurityAudit: false,
      };
    }
    return ROLE_PERMISSIONS[role];
  }, [role]);

  const hasPermission = (permission: keyof RolePermissions): boolean => {
    return Boolean(permissions[permission]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        decodedJWT,
        role,
        storageType,
        isAuthenticated,
        login,
        quickLogin,
        logout,
        setStorageType,
        permissions,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
