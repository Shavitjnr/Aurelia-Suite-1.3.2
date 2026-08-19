import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthProvider';
import { Shield, Copy, Check, X, Key, Lock, Eye, AlertCircle, Clock } from 'lucide-react';

interface JwtInspectorModalProps {
  onClose: () => void;
}

export const JwtInspectorModal: React.FC<JwtInspectorModalProps> = ({ onClose }) => {
  const { decodedJWT, token, storageType } = useAuth();
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [copiedBearer, setCopiedBearer] = useState(false);

  if (!decodedJWT || !token) return null;

  const parts = token.split('.');
  const headerB64 = parts[0] || '';
  const payloadB64 = parts[1] || '';
  const signatureB64 = parts[2] || '';

  const handleCopyRaw = () => {
    navigator.clipboard.writeText(token);
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2000);
  };

  const handleCopyBearer = () => {
    navigator.clipboard.writeText(`Authorization: Bearer ${token}`);
    setCopiedBearer(true);
    setTimeout(() => setCopiedBearer(false), 2000);
  };

  const getTimeRemaining = () => {
    if (!decodedJWT.payload.exp) return 'Infinite';
    const nowSec = Math.floor(Date.now() / 1000);
    const diffSec = decodedJWT.payload.exp - nowSec;
    if (diffSec <= 0) return 'EXPIRED';
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content jwt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Shield className="text-accent" size={24} />
            <div>
              <h3>Stateless JWT Security Token Inspector</h3>
              <p className="subtitle">Live analysis of decoded Header, Payload claims, and Base64URL signature</p>
            </div>
          </div>
          <button type="button" className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="inspector-stats-grid">
            <div className="stat-card">
              <Key size={18} className="text-accent" />
              <div className="stat-info">
                <span className="stat-label">Algorithm & Type</span>
                <span className="stat-value">{decodedJWT.header.alg} • {decodedJWT.header.typ}</span>
              </div>
            </div>

            <div className="stat-card">
              <Clock size={18} className="text-cyan-400" />
              <div className="stat-info">
                <span className="stat-label">Session Token TTL</span>
                <span className="stat-value text-cyan-400">{getTimeRemaining()}</span>
              </div>
            </div>
          </div>

          {/* Raw Encoded JWT Token */}
          <div className="jwt-raw-section">
            <div className="section-label-row">
              <span className="section-title">
                <Lock size={16} /> Encoded Base64URL JWT Token String
              </span>
              <div className="flex-gap">
                <button type="button" className="btn-copy-raw" onClick={handleCopyBearer}>
                  {copiedBearer ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedBearer ? 'Copied Header' : 'Copy Bearer Header'}</span>
                </button>
                <button type="button" className="btn-copy-raw" onClick={handleCopyRaw}>
                  {copiedRaw ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedRaw ? 'Copied' : 'Copy Token'}</span>
                </button>
              </div>
            </div>

            <div className="jwt-raw-box">
              <span className="part-header">{headerB64}</span>
              <span className="part-dot">.</span>
              <span className="part-payload">{payloadB64}</span>
              <span className="part-dot">.</span>
              <span className="part-signature">{signatureB64}</span>
            </div>
          </div>

          {/* Decoded Parts Grid */}
          <div className="jwt-components-grid">
            <div className="jwt-part-card">
              <div className="part-card-title">
                <span className="part-badge badge-header">HEADER</span>
                <span className="text-muted text-xs">Algorithm & Token Type</span>
              </div>
              <pre className="json-code">{JSON.stringify(decodedJWT.header, null, 2)}</pre>
            </div>

            <div className="jwt-part-card">
              <div className="part-card-title">
                <span className="part-badge badge-payload">PAYLOAD</span>
                <span className="text-muted text-xs">Decoded Claims & Roles</span>
              </div>
              <pre className="json-code">{JSON.stringify(decodedJWT.payload, null, 2)}</pre>
            </div>

            <div className="jwt-part-card">
              <div className="part-card-title">
                <span className="part-badge badge-signature">SIGNATURE</span>
                <span className="text-muted text-xs">Hologram Verification Hash</span>
              </div>
              <p className="json-code text-cyan-300 font-mono break-all">{decodedJWT.signature}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
