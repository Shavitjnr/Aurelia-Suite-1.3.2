import React from 'react';
import { Shield, Eye, Edit3, Crown } from 'lucide-react';

export const PermissionMatrix: React.FC = () => {
  const matrixData = [
    {
      action: 'View Content Calendar (/calendar)',
      admin: 'Yes',
      editor: 'Yes',
      viewer: 'Yes (Read-Only)',
    },
    {
      action: 'Drag-and-Drop Reschedule Posts',
      admin: 'No 🔒',
      editor: 'Yes (OWN Posts)',
      viewer: 'No 🔒',
    },
    {
      action: 'Create & Auto-save New Drafts',
      admin: 'No 🔒',
      editor: 'Yes',
      viewer: 'No',
    },
    {
      action: 'Fast `useMemo` Draft Search Filtering',
      admin: 'Yes',
      editor: 'Yes',
      viewer: 'Yes',
    },
    {
      action: 'Upload & Validate Media Attachments',
      admin: 'No 🔒',
      editor: 'Yes',
      viewer: 'No',
    },
    {
      action: 'Edit OWN Posts / Drafts',
      admin: 'No 🔒',
      editor: 'Yes',
      viewer: 'No',
    },
    {
      action: 'Edit OTHER Users\' Posts / Drafts',
      admin: 'No 🔒',
      editor: 'No 🔒',
      viewer: 'No',
    },
    {
      action: 'Publish Drafts to Social Channels',
      admin: 'No 🔒',
      editor: 'Yes',
      viewer: 'No',
    },
    {
      action: 'Delete Posts / Drafts (System-wide)',
      admin: 'Yes (ALL Posts)',
      editor: 'No 🔒',
      viewer: 'No',
    },
    {
      action: 'Access Admin Governance Panel (/admin)',
      admin: 'Yes',
      editor: 'No 🔒',
      viewer: 'No',
    },
  ];

  return (
    <div className="permission-matrix-card">
      <div className="card-header-simple">
        <Shield size={20} className="text-purple-400" />
        <h3>Role-Based Access Control (RBAC) & System Capabilities Matrix</h3>
      </div>

      <div className="table-responsive">
        <table className="rbac-table">
          <thead>
            <tr>
              <th>System Capability / Resource Permission</th>
              <th className="text-center th-admin">
                <Crown size={16} /> Admin
              </th>
              <th className="text-center th-editor">
                <Edit3 size={16} /> Editor
              </th>
              <th className="text-center th-viewer">
                <Eye size={16} /> Viewer
              </th>
            </tr>
          </thead>
          <tbody>
            {matrixData.map((row, idx) => (
              <tr key={idx}>
                <td className="action-name">{row.action}</td>
                <td className="text-center">
                  <span className={`matrix-pill ${row.admin.includes('Yes') ? 'admin-pill' : 'no-pill'}`}>
                    {row.admin}
                  </span>
                </td>
                <td className="text-center">
                  <span className={`matrix-pill ${row.editor.includes('Yes') ? 'editor-pill' : 'no-pill'}`}>
                    {row.editor}
                  </span>
                </td>
                <td className="text-center">
                  <span className={`matrix-pill ${row.viewer.includes('Yes') ? 'viewer-pill' : 'no-pill'}`}>
                    {row.viewer}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
