import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthProvider';
import {
  Shield,
  ShieldAlert,
  KeyRound,
  LogOut,
  LayoutDashboard,
  FileEdit,
  SlidersHorizontal,
  Calendar,
  HardDrive,
  CheckCircle2,
} from 'lucide-react';
import { JwtInspectorModal } from '../common/JwtInspector';

export const Navbar: React.FC = () => {
  const { user, role, logout, storageType, isAuthenticated, permissions } = useAuth();
  const navigate = useNavigate();
  const [showJwtInspector, setShowJwtInspector] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeClass = (r: string | null) => {
    switch (r) {
      case 'Admin':
        return 'role-badge badge-admin';
      case 'Editor':
        return 'role-badge badge-editor';
      case 'Viewer':
        return 'role-badge badge-viewer';
      default:
        return 'role-badge';
    }
  };

  return (
    <>
      <header className="main-navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <div className="brand-logo">
              <KeyRound className="brand-icon" size={24} />
            </div>
            <div className="brand-text">
              <span className="brand-title">FullStack Suite</span>
              <span className="brand-subtitle">Exp 2 • Exp 3 • Optimized Search</span>
            </div>
          </div>

          {isAuthenticated && (
            <nav className="nav-links">
              <NavLink
                to="/dashboard"
                className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>

              <NavLink
                to="/calendar"
                className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
                title="Content Calendar & Drag-and-Drop Scheduler"
              >
                <Calendar size={18} />
                <span>Calendar</span>
              </NavLink>

              <NavLink
                to="/editor"
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''} ${!permissions.canViewEditorArea ? 'restricted' : ''}`
                }
                title={!permissions.canViewEditorArea ? 'Requires Editor or Admin role' : 'Editor & Multi-Channel Post Workspace'}
              >
                <FileEdit size={18} />
                <span>Editor & Drafts</span>
                {!permissions.canViewEditorArea && <ShieldAlert size={14} className="lock-indicator" />}
              </NavLink>

              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''} ${!permissions.canViewAdminPanel ? 'restricted' : ''}`
                }
                title={!permissions.canViewAdminPanel ? 'Requires Admin role ONLY' : 'Admin Control Panel'}
              >
                <SlidersHorizontal size={18} />
                <span>Admin Panel</span>
                {!permissions.canViewAdminPanel && <ShieldAlert size={14} className="lock-indicator" />}
              </NavLink>
            </nav>
          )}

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="btn-jwt-inspector"
                  onClick={() => setShowJwtInspector(true)}
                  title="Inspect JWT Token Payload & Signature"
                >
                  <Shield size={16} className="text-accent" />
                  <span>Inspect JWT</span>
                  <span className="live-dot" />
                </button>

                <div className="storage-chip" title={`Token stored in ${storageType}`}>
                  <HardDrive size={14} />
                  <span>{storageType === 'localStorage' ? 'Local' : 'Session'}</span>
                </div>

                <div className="user-profile-pill">
                  <span className="user-avatar">{user?.avatar}</span>
                  <div className="user-info">
                    <span className="user-name">{user?.name}</span>
                    <span className={getRoleBadgeClass(role)}>
                      {role === 'Admin' ? '👑 Admin' : role === 'Editor' ? '✍️ Editor' : '👀 Viewer'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-logout"
                  onClick={handleLogout}
                  title="Logout and clear JWT session"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <NavLink to="/login" className="btn-login-nav">
                <CheckCircle2 size={16} />
                <span>Sign In</span>
              </NavLink>
            )}
          </div>
        </div>
      </header>

      {showJwtInspector && (
        <JwtInspectorModal onClose={() => setShowJwtInspector(false)} />
      )}
    </>
  );
};
