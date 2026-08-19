import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthProvider';
import { useDrafts } from '../contexts/DraftContext';
import { MOCK_USERS_DB } from '../api/authService';
import type { UserRole } from '../routes/roles';
import {
  SlidersHorizontal,
  Users,
  Shield,
  Trash2,
  Lock,
  Crown,
  CheckCircle,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { user, permissions } = useAuth();
  const { drafts, deleteDraft, updateDraftStatus } = useDrafts();
  const [usersList, setUsersList] = useState(
    Object.values(MOCK_USERS_DB).map((item) => item.user)
  );

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    showToast(`Updated user role to ${newRole}!`);
  };

  const handleDeletePost = (id: string, title: string) => {
    deleteDraft(id);
    showToast(`Deleted post "${title}".`);
  };

  return (
    <div className="page-container">
      {toast && (
        <div className="toast-notification toast-success">
          <Sparkles size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Admin Header Banner */}
      <div className="page-header-card header-admin">
        <div className="header-info">
          <div className="header-icon-box icon-admin">
            <SlidersHorizontal size={26} />
          </div>
          <div>
            <h2>Admin Control Panel & System Governance</h2>
            <p className="subtitle">
              User role management, global content moderation, and security audit log.
            </p>
          </div>
        </div>

        <div className="header-badge-group">
          <span className="security-badge">
            <Shield size={14} /> Full Superuser Access Granted
          </span>
        </div>
      </div>

      <div className="admin-grid-2col">
        {/* User Management Section */}
        <div className="admin-card glass-card">
          <div className="card-header-simple">
            <Users size={20} className="text-accent" />
            <h3>User Accounts & Role Assignments</h3>
          </div>

          <div className="table-responsive">
            <table className="admin-table">
              <caption className="sr-only">User accounts and role assignments</caption>
              <colgroup>
                <col className="admin-col-profile" />
                <col className="admin-col-email" />
                <col className="admin-col-active-role" />
                <col className="admin-col-assign-role" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">User Profile</th>
                  <th scope="col">Email</th>
                  <th scope="col">Active Role</th>
                  <th scope="col">Assign Role</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-table-cell">
                        <strong>{u.name}</strong>
                        <span className="mini-id">{u.id}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={`role-badge ${
                          u.role === 'Admin'
                            ? 'badge-admin'
                            : u.role === 'Editor'
                            ? 'badge-editor'
                            : 'badge-viewer'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleRoleChange(u.id, e.target.value as UserRole)
                        }
                        className="select-role-small"
                      >
                        <option value="Admin">Crown Admin</option>
                        <option value="Editor">Editor Writer</option>
                        <option value="Viewer">Viewer Guest</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Global Content Moderation */}
        <div className="admin-card glass-card">
          <div className="card-header-simple">
            <Lock size={20} className="text-rose-400" />
            <h3>Global Content Moderation ({drafts.length} Posts)</h3>
          </div>

          <div className="admin-drafts-list">
            {drafts.map((d) => (
              <div key={d.id} className="admin-draft-item">
                <div className="admin-draft-info">
                  <strong>{d.title}</strong>
                  <div className="admin-draft-sub">
                    <span>By {d.authorName} ({d.authorRole})</span>
                    <span>• Status: {d.status}</span>
                  </div>
                </div>

                <div className="flex-gap">
                  {d.status !== 'published' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-success"
                      onClick={() => updateDraftStatus(d.id, 'published')}
                    >
                      Publish
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeletePost(d.id, d.title)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
