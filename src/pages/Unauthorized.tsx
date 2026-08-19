import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthProvider';
import { ShieldAlert, ArrowLeft, KeyRound } from 'lucide-react';

export const Unauthorized: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as { requiredRoles?: string[]; currentRole?: string } | null;
  const requiredRoles = state?.requiredRoles || ['Admin'];

  return (
    <div className="unauthorized-page-container">
      <div className="unauthorized-card glass-card">
        <div className="shield-icon-wrapper">
          <ShieldAlert size={48} className="text-rose-500" />
        </div>

        <span className="error-code">ERROR 403 • ACCESS FORBIDDEN</span>
        <h2>Permission Privileges Insufficient</h2>
        <p className="description">
          The requested page requires elevated role authorization credentials. Your current JWT access wristband does not possess required privileges.
        </p>

        <div className="rbac-context-box">
          <div className="context-row">
            <span>Your Active Role:</span>
            <strong className="highlight-current">{role || 'Unauthenticated'}</strong>
          </div>
          <div className="context-row">
            <span>Required Privilege:</span>
            <strong className="highlight-required">{requiredRoles.join(' or ')}</strong>
          </div>
        </div>

        <div className="unauthorized-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={16} /> Return to Dashboard
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
            <KeyRound size={16} /> Switch Account
          </button>
        </div>
      </div>
    </div>
  );
};
