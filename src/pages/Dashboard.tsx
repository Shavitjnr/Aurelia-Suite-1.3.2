import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthProvider';
import { useDrafts } from '../contexts/DraftContext';
import { PermissionMatrix } from '../components/common/PermissionMatrix';
import {
  Shield,
  Crown,
  FileEdit,
  SlidersHorizontal,
  Calendar,
  Key,
  HardDrive,
  CheckCircle,
  FileText,
  Zap,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, role, decodedJWT, storageType, permissions } = useAuth();
  const { drafts } = useDrafts();
  const navigate = useNavigate();

  const draftCount = drafts.filter((d) => d.status === 'draft').length;
  const publishedCount = drafts.filter((d) => d.status === 'published').length;
  const scheduledCount = drafts.filter((d) => d.status === 'scheduled').length;

  return (
    <div className="page-container">
      {/* Welcome Hero Banner */}
      <div className="welcome-banner-card">
        <div className="welcome-content">
          <div className="user-hero-avatar">{user?.avatar}</div>
          <div className="welcome-text">
            <h2>Welcome back, {user?.name}!</h2>
            <p className="subtitle">
              Authenticated via <strong>Stateless JWT</strong> with active role:{' '}
              <span className={`role-badge ${role === 'Admin' ? 'badge-admin' : role === 'Editor' ? 'badge-editor' : 'badge-viewer'}`}>
                {role === 'Admin' ? '👑 Admin' : role === 'Editor' ? '✍️ Editor' : '👀 Viewer'}
              </span>
            </p>
          </div>
        </div>

        <div className="welcome-stats flex-gap">
          <div className="mini-stat-chip">
            <HardDrive size={16} className="text-accent" />
            <div>
              <span className="stat-lbl">Token Storage</span>
              <strong className="stat-val">{storageType}</strong>
            </div>
          </div>

          <div className="mini-stat-chip">
            <Calendar size={16} className="text-cyan-400" />
            <div>
              <span className="stat-lbl">Scheduled Posts</span>
              <strong className="stat-val">{scheduledCount} Posts</strong>
            </div>
          </div>

          <div className="mini-stat-chip">
            <FileText size={16} className="text-purple-400" />
            <div>
              <span className="stat-lbl">Active Drafts</span>
              <strong className="stat-val">{draftCount} Drafts</strong>
            </div>
          </div>

          <div className="mini-stat-chip">
            <CheckCircle size={16} className="text-emerald-400" />
            <div>
              <span className="stat-lbl">Published Posts</span>
              <strong className="stat-val">{publishedCount} Posts</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="quick-access-grid">
        <div className="quick-card clickable" onClick={() => navigate('/calendar')}>
          <div className="quick-card-icon icon-calendar">
            <Calendar size={24} />
          </div>
          <div className="quick-card-info">
            <h4>Content Calendar</h4>
            <p>Interactive Month, Week, and Day views. View events & delete posts (Admin).</p>
          </div>
          <span className="access-tag text-emerald-400">Granted ✓</span>
        </div>

        <div
          className={`quick-card ${permissions.canViewEditorArea ? 'clickable' : 'disabled'}`}
          onClick={() => permissions.canViewEditorArea && navigate('/editor')}
        >
          <div className="quick-card-icon icon-editor">
            <FileEdit size={24} />
          </div>
          <div className="quick-card-info">
            <h4>Editor & Media Workspace (Exp 1.2)</h4>
            <p>Create posts, character limits, platform validation & 1.5s auto-save (Editors).</p>
          </div>
          {!permissions.canViewEditorArea ? (
            <span className="lock-tag">Requires Editor Role</span>
          ) : (
            <span className="access-tag text-emerald-400">Granted ✓</span>
          )}
        </div>

        <div
          className={`quick-card ${permissions.canViewAdminPanel ? 'clickable' : 'disabled'}`}
          onClick={() => permissions.canViewAdminPanel && navigate('/admin')}
        >
          <div className="quick-card-icon icon-admin">
            <SlidersHorizontal size={24} />
          </div>
          <div className="quick-card-info">
            <h4>Admin Governance Panel</h4>
            <p>System security audit logs, user role assignments, and post deletion controls.</p>
          </div>
          {!permissions.canViewAdminPanel ? (
            <span className="lock-tag">Admin Role Only 🔒</span>
          ) : (
            <span className="access-tag text-emerald-400">Granted ✓</span>
          )}
        </div>
      </div>

      {/* JWT Diagnostics Grid */}
      <div className="diagnostics-grid">
        <div className="diag-card">
          <div className="diag-header">
            <Key size={18} className="text-accent" />
            <h3>JWT Session Claims Summary</h3>
          </div>
          <div className="diag-body">
            <div className="claim-row">
              <span className="claim-key">Subject (sub):</span>
              <span className="claim-val monospace">{decodedJWT?.payload.sub}</span>
            </div>
            <div className="claim-row">
              <span className="claim-key">Email Claim:</span>
              <span className="claim-val">{decodedJWT?.payload.email}</span>
            </div>
            <div className="claim-row">
              <span className="claim-key">Role Claim:</span>
              <span className="claim-val highlight-role">{decodedJWT?.payload.role}</span>
            </div>
            <div className="claim-row">
              <span className="claim-key">Issued At (iat):</span>
              <span className="claim-val">
                {decodedJWT?.payload.iat ? new Date(decodedJWT.payload.iat * 1000).toLocaleTimeString() : 'N/A'}
              </span>
            </div>
            <div className="claim-row">
              <span className="claim-key">Expires At (exp):</span>
              <span className="claim-val">
                {decodedJWT?.payload.exp ? new Date(decodedJWT.payload.exp * 1000).toLocaleTimeString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        <div className="diag-card">
          <div className="diag-header">
            <Shield size={18} className="text-emerald-400" />
            <h3>Role Privileges & Search Optimization</h3>
          </div>
          <div className="diag-body">
            <div className="privilege-pill-list">
              <span className="privilege-tag active">
                ⚡ useMemo Search Profiling
              </span>
              <span className={`privilege-tag ${permissions.canSchedulePosts ? 'active' : 'inactive'}`}>
                {permissions.canSchedulePosts ? '✓ Drag & Drop Schedule' : '🔒 Read-Only Calendar'}
              </span>
              <span className={`privilege-tag ${permissions.canCreateDrafts ? 'active' : 'inactive'}`}>
                {permissions.canCreateDrafts ? '✓ Auto-Save Drafts' : '🔒 Create Posts (Editor Only)'}
              </span>
              <span className={`privilege-tag ${permissions.canEditDrafts ? 'active' : 'inactive'}`}>
                {permissions.canEditDrafts ? '✓ Edit Posts' : '🔒 Edit Posts (Editor Only)'}
              </span>
              <span className={`privilege-tag ${permissions.canDeleteDrafts ? 'active' : 'inactive'}`}>
                {permissions.canDeleteDrafts ? '✓ Delete Posts (Admin Privilege)' : '🔒 Delete Disabled'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <PermissionMatrix />
    </div>
  );
};
