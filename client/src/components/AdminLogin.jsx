import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, Shield, Key, Eye, EyeOff,
  AlertTriangle, Loader2, CheckCircle2,
  ShieldCheck, Server, Fingerprint, Activity
} from 'lucide-react';

/* ── Security stats shown on the left panel ──────── */
const STATS = [
  { icon: ShieldCheck, label: 'Access Level',    value: 'ADMIN',    color: '#f59e0b' },
  { icon: Server,      label: 'System Status',   value: 'ONLINE',   color: '#10b981' },
  { icon: Activity,    label: 'Protocol',         value: 'ACTIVE',   color: '#3b82f6' },
  { icon: Fingerprint, label: 'Auth Method',     value: 'PASSWORD', color: '#8b5cf6' },
];

const AdminLogin = ({ onLogin }) => {
  const [password, setPassword]   = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError]         = useState('');
  const [attempts, setAttempts]   = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    await new Promise(r => setTimeout(r, 900));

    if (password === 'admin123') {
      onLogin();
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setError(
        newAttempts >= 3
          ? `Access denied. ${newAttempts} failed attempts recorded.`
          : 'Invalid credentials. Access denied.'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="al-root">

      {/* ── Left: Secure Panel ── */}
      <div className="al-secure-panel">
        {/* Animated background grid */}
        <div className="al-grid-bg" />

        {/* Glow orbs */}
        <div className="al-orb al-orb-1" />
        <div className="al-orb al-orb-2" />

        <div className="al-panel-content">
          {/* Top brand */}
          <div className="al-panel-brand">
            <div className="al-brand-badge">
              <Shield size={18} />
            </div>
            <div>
              <p className="al-brand-name">FileHub</p>
              <p className="al-brand-sub">Secure Administration</p>
            </div>
          </div>

          {/* Central shield */}
          <div className="al-shield-wrap">
            <motion.div
              className="al-shield-ring al-ring-3"
              animate={{ rotate: -360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="al-shield-ring al-ring-2"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="al-shield-ring al-ring-1"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="al-shield-core">
              <ShieldCheck size={36} />
            </div>
          </div>

          {/* Headline */}
          <div className="al-headline">
            <h2 className="al-h2">Restricted<br />Access Zone</h2>
            <p className="al-p">
              This portal is for authorized administrators only. All access attempts are logged and monitored.
            </p>
          </div>

          {/* Stats grid */}
          <div className="al-stats">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                className="al-stat"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
              >
                <div className="al-stat-icon" style={{ color: s.color }}>
                  <s.icon size={14} />
                </div>
                <div className="al-stat-info">
                  <p className="al-stat-label">{s.label}</p>
                  <p className="al-stat-value" style={{ color: s.color }}>{s.value}</p>
                </div>
                <div className="al-stat-dot" style={{ background: s.color }} />
              </motion.div>
            ))}
          </div>

          {/* Warning */}
          <div className="al-warning">
            <AlertTriangle size={12} />
            <span>Unauthorized access is a criminal offense under IT Act 2000</span>
          </div>
        </div>
      </div>

      {/* ── Right: Form Panel ── */}
      <div className="al-form-panel">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="al-form-wrap"
        >
          {/* Header */}
          <div className="al-form-header">
            <div className="al-form-icon">
              <Key size={22} />
            </div>
            <div>
              <h1 className="al-form-title">Admin Authentication</h1>
              <p className="al-form-sub">Enter your credentials to proceed</p>
            </div>
          </div>

          {/* Attempts warning */}
          <AnimatePresence>
            {attempts >= 2 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="al-attempts-warn"
              >
                <AlertTriangle size={16} />
                <span><strong>{attempts} failed attempts</strong> — account will be locked after 5.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="al-form">
            <div className="al-field">
              <label className="al-label">
                <Lock size={13} /> Admin Password
              </label>
              <div className="al-input-wrap">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  className={`al-input ${error ? 'al-input-error' : ''}`}
                  placeholder="Enter your admin password"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  className="al-eye"
                  onClick={() => setShowPwd(!showPwd)}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="al-error"
                >
                  <AlertTriangle size={14} />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting || !password}
              className="al-submit"
            >
              {isSubmitting ? (
                <><Loader2 size={17} className="al-spin" /> Verifying…</>
              ) : (
                <><ShieldCheck size={17} /> Access Portal</>
              )}
            </button>

            {/* Progress indicator during auth */}
            <AnimatePresence>
              {isSubmitting && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="al-progress-wrap"
                >
                  <div className="al-progress-bar">
                    <motion.div
                      className="al-progress-fill"
                      initial={{ width: '0%' }}
                      animate={{ width: '90%' }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="al-progress-text">Authenticating credentials…</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Security note */}
          <div className="al-security-note">
            <div className="al-note-dot" />
            <p>This session is encrypted and logged. All admin actions are audited.</p>
          </div>
        </motion.div>

        {/* Corner watermark */}
        <div className="al-watermark">ADMIN PORTAL · RESTRICTED</div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Root */
        .al-root { display: flex; min-height: calc(100vh - 8rem); border-radius: 24px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.12); border: 1px solid #e2e8f0; background: #fff; }

        /* Secure Left Panel */
        .al-secure-panel { flex: 0 0 42%; background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #0f2a4a 100%); padding: 2.5rem; display: flex; align-items: stretch; position: relative; overflow: hidden; }

        /* Grid background */
        .al-grid-bg { position: absolute; inset: 0; background-image: linear-gradient(rgba(59,130,246,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.07) 1px, transparent 1px); background-size: 32px 32px; }

        /* Glow orbs */
        .al-orb { position: absolute; border-radius: 50%; filter: blur(80px); }
        .al-orb-1 { width: 280px; height: 280px; background: rgba(59,130,246,0.18); top: -60px; right: -60px; }
        .al-orb-2 { width: 200px; height: 200px; background: rgba(139,92,246,0.12); bottom: -40px; left: -40px; }

        .al-panel-content { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 1.75rem; justify-content: space-between; width: 100%; }

        /* Brand */
        .al-panel-brand { display: flex; align-items: center; gap: 0.75rem; }
        .al-brand-badge { width: 38px; height: 38px; border-radius: 10px; background: rgba(59,130,246,0.2); border: 1px solid rgba(59,130,246,0.3); display: flex; align-items: center; justify-content: center; color: #60a5fa; }
        .al-brand-name { font-size: 1rem; font-weight: 800; color: #f1f5f9; letter-spacing: -0.02em; margin: 0; line-height: 1.2; }
        .al-brand-sub { font-size: 0.65rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.1em; margin: 0; }

        /* Shield animation */
        .al-shield-wrap { display: flex; align-items: center; justify-content: center; position: relative; height: 140px; }
        .al-shield-ring { position: absolute; border-radius: 50%; border: 1px solid; }
        .al-ring-1 { width: 110px; height: 110px; border-color: rgba(59,130,246,0.25); background: rgba(59,130,246,0.06); }
        .al-ring-2 { width: 90px; height: 90px; border-color: rgba(59,130,246,0.35); border-style: dashed; }
        .al-ring-3 { width: 128px; height: 128px; border-color: rgba(99,102,241,0.15); border-style: dotted; }
        .al-shield-core { width: 70px; height: 70px; border-radius: 18px; background: linear-gradient(135deg, #2563eb, #7c3aed); display: flex; align-items: center; justify-content: center; color: #fff; box-shadow: 0 0 30px rgba(37,99,235,0.4), 0 0 60px rgba(37,99,235,0.15); position: relative; z-index: 1; }

        /* Headline */
        .al-h2 { font-size: 1.625rem; font-weight: 800; color: #f1f5f9; letter-spacing: -0.04em; line-height: 1.2; margin: 0 0 0.5rem; }
        .al-p { font-size: 0.8125rem; color: #64748b; line-height: 1.7; margin: 0; }

        /* Stats */
        .al-stats { display: flex; flex-direction: column; gap: 0.5rem; }
        .al-stat { display: flex; align-items: center; gap: 0.75rem; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.625rem 0.875rem; }
        .al-stat-icon { flex-shrink: 0; }
        .al-stat-info { flex: 1; }
        .al-stat-label { font-size: 0.65rem; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin: 0; }
        .al-stat-value { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.05em; margin: 0.1rem 0 0; }
        .al-stat-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 6px currentColor; }

        /* Warning */
        .al-warning { display: flex; align-items: center; gap: 0.5rem; color: #ef4444; font-size: 0.65rem; font-weight: 500; opacity: 0.7; }
        .al-warning svg { flex-shrink: 0; }

        /* Right form panel */
        .al-form-panel { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 3rem 2.5rem; background: #fff; position: relative; }
        .al-form-wrap { width: 100%; max-width: 380px; display: flex; flex-direction: column; gap: 1.75rem; }

        /* Form header */
        .al-form-header { display: flex; align-items: flex-start; gap: 1rem; }
        .al-form-icon { width: 50px; height: 50px; border-radius: 14px; background: linear-gradient(135deg, #1e293b, #334155); display: flex; align-items: center; justify-content: center; color: #f59e0b; flex-shrink: 0; box-shadow: 0 6px 18px rgba(15,23,42,0.2); }
        .al-form-title { font-size: 1.375rem; font-weight: 800; color: #0f172a; letter-spacing: -0.03em; margin: 0 0 0.25rem; }
        .al-form-sub { font-size: 0.8125rem; color: #64748b; margin: 0; }

        /* Attempts warning */
        .al-attempts-warn { display: flex; align-items: flex-start; gap: 0.625rem; background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 0.875rem 1rem; color: #92400e; font-size: 0.8125rem; overflow: hidden; }

        /* Form fields */
        .al-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .al-field { display: flex; flex-direction: column; gap: 0.5rem; }
        .al-label { font-size: 0.8125rem; font-weight: 600; color: #374151; display: flex; align-items: center; gap: 0.4rem; }
        .al-input-wrap { position: relative; }
        .al-input { width: 100%; padding: 0.875rem 3rem 0.875rem 1rem; border: 1.5px solid #e2e8f0; border-radius: 12px; font-family: inherit; font-size: 0.9375rem; color: #0f172a; background: #f8fafc; transition: border-color 0.2s, box-shadow 0.2s, background 0.2s; }
        .al-input:focus { outline: none; background: #fff; border-color: #1e293b; box-shadow: 0 0 0 3px rgba(15,23,42,0.08); }
        .al-input-error { border-color: #ef4444 !important; box-shadow: 0 0 0 3px rgba(239,68,68,0.1) !important; background: #fef2f2 !important; }
        .al-eye { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); border: none; background: transparent; color: #94a3b8; cursor: pointer; padding: 4px; display: flex; transition: color 0.2s; }
        .al-eye:hover { color: #475569; }

        /* Error */
        .al-error { display: flex; align-items: flex-start; gap: 0.5rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 0.75rem 1rem; color: #dc2626; font-size: 0.8125rem; font-weight: 500; }

        /* Submit */
        .al-submit { display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.9rem; background: linear-gradient(135deg, #1e293b, #334155); color: #fff; border: none; border-radius: 12px; font-family: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.2s; letter-spacing: -0.01em; }
        .al-submit:hover:not(:disabled) { background: linear-gradient(135deg, #0f172a, #1e293b); box-shadow: 0 8px 20px rgba(15,23,42,0.3); transform: translateY(-1px); }
        .al-submit:disabled { opacity: 0.55; cursor: not-allowed; }

        /* Progress */
        .al-progress-wrap { display: flex; flex-direction: column; gap: 0.4rem; }
        .al-progress-bar { width: 100%; height: 4px; background: #f1f5f9; border-radius: 100px; overflow: hidden; }
        .al-progress-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #7c3aed); border-radius: 100px; }
        .al-progress-text { font-size: 0.7rem; color: #94a3b8; font-weight: 500; text-align: center; }

        /* Security note */
        .al-security-note { display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.875rem 1rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; }
        .al-note-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 3px rgba(16,185,129,0.15); flex-shrink: 0; margin-top: 5px; }
        .al-security-note p { font-size: 0.75rem; color: #64748b; line-height: 1.5; margin: 0; }

        /* Watermark */
        .al-watermark { position: absolute; bottom: 1.25rem; right: 1.5rem; font-size: 0.6rem; font-weight: 700; color: #e2e8f0; letter-spacing: 0.15em; text-transform: uppercase; }

        /* Spin */
        @keyframes al-spin { to { transform: rotate(360deg); } }
        .al-spin { animation: al-spin 0.8s linear infinite; }

        /* Responsive */
        @media (max-width: 768px) {
          .al-root { flex-direction: column; border-radius: 16px; }
          .al-secure-panel { flex: none; padding: 1.75rem; }
          .al-shield-wrap { height: 100px; }
          .al-headline { display: none; }
          .al-stats { display: none; }
          .al-form-panel { padding: 2rem 1.5rem; }
        }
      `}} />
    </div>
  );
};

export default AdminLogin;
