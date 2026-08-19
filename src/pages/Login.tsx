import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthProvider';
import type { StorageType } from '../types/auth';
import {
  KeyRound,
  ShieldCheck,
  HardDrive,
  Crown,
  Edit3,
  Eye,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Zap,
} from 'lucide-react';

export const Login: React.FC = () => {
  const { login, quickLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedStorage, setSelectedStorage] = useState<StorageType>('localStorage');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await login(email, password, selectedStorage);
      navigate('/dashboard');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Authentication failed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAccountLogin = async (presetEmail: string) => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await quickLogin(presetEmail, selectedStorage);
      navigate('/dashboard');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page-container">
      <div className="login-card-wrapper glass-card">
        <div className="login-header text-center">
          <div className="login-icon-badge">
            <KeyRound size={32} className="text-accent" />
          </div>
          <h2>Stateless JWT Authentication Portal</h2>
        </div>

        {/* 1-Click Quick Preset Accounts */}
        <div className="preset-accounts-box">
          <div className="preset-header">
            <Sparkles size={16} className="text-amber-400" />
            <span>Select 1-Click Role Account:</span>
          </div>

          <div className="preset-buttons-grid">
            <button
              type="button"
              className="preset-btn btn-admin"
              onClick={() => handleQuickAccountLogin('admin@system.com')}
              disabled={isLoading}
            >
              <Crown className="text-rose-400" size={20} />
              <div className="preset-info">
                <span className="preset-title">👑 Admin Account</span>
                <span className="preset-email">admin@system.com</span>
              </div>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="preset-btn btn-editor"
              onClick={() => handleQuickAccountLogin('editor@system.com')}
              disabled={isLoading}
            >
              <Edit3 className="text-indigo-400" size={20} />
              <div className="preset-info">
                <span className="preset-title">✍️ Editor Account</span>
                <span className="preset-email">editor@system.com</span>
              </div>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="preset-btn btn-viewer"
              onClick={() => handleQuickAccountLogin('viewer@system.com')}
              disabled={isLoading}
            >
              <Eye className="text-emerald-400" size={20} />
              <div className="preset-info">
                <span className="preset-title">👀 Viewer Account</span>
                <span className="preset-email">viewer@system.com</span>
              </div>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div className="divider-row">
          <span>OR LOGIN WITH CREDENTIALS</span>
        </div>

        {errorMessage && (
          <div className="alert-box alert-error">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleManualLogin} className="login-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="e.g. admin@system.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter account password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
            />
          </div>

          {/* Storage Mechanism Picker */}
          <div className="form-group">
            <label>Client-Side JWT Storage Strategy</label>
            <div className="storage-toggle-grid">
              <div
                className={`storage-option ${selectedStorage === 'localStorage' ? 'selected' : ''}`}
                onClick={() => setSelectedStorage('localStorage')}
              >
                <HardDrive size={18} className="text-indigo-400" />
                <div>
                  <strong>localStorage</strong>
                  <span> Persists across browser sessions</span>
                </div>
              </div>

              <div
                className={`storage-option ${selectedStorage === 'sessionStorage' ? 'selected' : ''}`}
                onClick={() => setSelectedStorage('sessionStorage')}
              >
                <HardDrive size={18} className="text-cyan-400" />
                <div>
                  <strong>sessionStorage</strong>
                  <span> Cleared upon closing tab</span>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isLoading}>
            <span>{isLoading ? 'Signing In...' : 'Sign In with JWT Session'}</span>
          </button>
        </form>

        <div className="login-features-strip">
          <div className="feature-item">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>Stateless JWT</span>
          </div>
          <div className="feature-item">
            <Zap size={14} className="text-amber-400" />
            <span>Live Profiler</span>
          </div>
          <div className="feature-item">
            <Sparkles size={14} className="text-purple-400" />
            <span>Drag & Drop</span>
          </div>
        </div>
      </div>
    </div>
  );
};
