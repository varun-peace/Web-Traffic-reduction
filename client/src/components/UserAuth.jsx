import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import {
  Mail, Lock, UserPlus, LogIn, AlertCircle,
  Loader2, Eye, EyeOff, FileText, Image, Video, Music,
  CheckCircle, ArrowRight, Shield, Zap, File
} from 'lucide-react';

/* ── Feature highlights shown in the left panel ─── */
const FEATURES = [
  { icon: File,     label: 'Documents',  desc: 'PDF, DOC, DOCX and more',  color: '#2563eb', bg: '#eff6ff' },
  { icon: Image,    label: 'Images',     desc: 'PNG, JPG, GIF, WebP',       color: '#059669', bg: '#ecfdf5' },
  { icon: Video,    label: 'Videos',     desc: 'MP4, MOV, WebM',            color: '#7c3aed', bg: '#f5f3ff' },
  { icon: Music,    label: 'Audio',      desc: 'MP3, WAV, OGG',             color: '#d97706', bg: '#fffbeb' },
];

const UserAuth = ({ onLogin }) => {
  const [isLogin, setIsLogin]     = useState(true);
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const endpoint = isLogin ? '/login' : '/signup';
      const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Authentication failed');

      if (!isLogin) {
        setSuccess('Account created! Logging you in…');
        setTimeout(() => onLogin(data.user), 800);
      } else {
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
  };

  return (
    <div className="ua-root">
      {/* ── Left Hero Panel ── */}
      <div className="ua-hero">
        {/* Background blobs */}
        <div className="ua-blob ua-blob-1" />
        <div className="ua-blob ua-blob-2" />
        <div className="ua-blob ua-blob-3" />

        <div className="ua-hero-content">
          {/* Brand */}
          <div className="ua-hero-brand">
            <div className="ua-hero-logo">
              <FileText size={26} />
            </div>
            <div>
              <span className="ua-hero-name">FileHub</span>
              <span className="ua-hero-tagline">Secure Delivery</span>
            </div>
          </div>

          {/* Headline */}
          <div className="ua-hero-headline">
            <h2 className="ua-hero-h2">Everything you<br />need, delivered<br />securely.</h2>
            <p className="ua-hero-p">
              Access documents, images, videos, and audio files shared by your organization — all in one place.
            </p>
          </div>

          {/* Feature grid */}
          <div className="ua-features">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
                className="ua-feature-chip"
              >
                <div className="ua-feature-icon" style={{ background: f.bg, color: f.color }}>
                  <f.icon size={14} />
                </div>
                <div>
                  <p className="ua-feature-label">{f.label}</p>
                  <p className="ua-feature-desc">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Trust badge */}
          <div className="ua-trust">
            <Shield size={14} />
            <span>Enterprise-grade encryption · Zero-knowledge storage</span>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="ua-form-panel">
        <div className="ua-form-wrap">
          {/* Mode toggle pills */}
          <div className="ua-toggle">
            <button
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`ua-toggle-btn ${isLogin ? 'active' : ''}`}
            >
              <LogIn size={15} /> Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`ua-toggle-btn ${!isLogin ? 'active' : ''}`}
            >
              <UserPlus size={15} /> Sign Up
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? 'login' : 'signup'}
              initial={{ opacity: 0, x: isLogin ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <div className="ua-form-header">
                <h1 className="ua-form-title">
                  {isLogin ? 'Welcome back' : 'Create account'}
                </h1>
                <p className="ua-form-sub">
                  {isLogin
                    ? 'Sign in to access your shared files'
                    : 'Join and start accessing shared resources'}
                </p>
              </div>

              <form onSubmit={handleAuth} className="ua-form">
                {/* Email */}
                <div className="ua-field">
                  <label className="ua-label">Email address</label>
                  <div className="ua-input-wrap">
                    <Mail size={16} className="ua-input-icon" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(''); }}
                      className="ua-input"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="ua-field">
                  <label className="ua-label">Password</label>
                  <div className="ua-input-wrap">
                    <Lock size={16} className="ua-input-icon" />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(''); }}
                      className="ua-input ua-input-pwd"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      className="ua-eye"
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
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="ua-error"
                    >
                      <AlertCircle size={14} />
                      <span>{error}</span>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="ua-success"
                    >
                      <CheckCircle size={14} />
                      <span>{success}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="ua-submit"
                >
                  {loading
                    ? <><Loader2 size={17} className="ua-spin" /> Authenticating…</>
                    : <>{isLogin ? <><LogIn size={17} /> Sign In</> : <><UserPlus size={17} /> Create Account</>}</>
                  }
                </button>

                {/* Divider */}
                <div className="ua-divider"><span>or</span></div>

                {/* Switch mode link */}
                <button type="button" className="ua-switch" onClick={switchMode}>
                  {isLogin
                    ? "Don't have an account? Sign up free"
                    : 'Already have an account? Sign in'}
                  <ArrowRight size={14} />
                </button>
              </form>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="ua-footer-note">Protected by FileHub · End-to-end encrypted</p>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Root: full-screen split */
        .ua-root { display: flex; min-height: calc(100vh - 8rem); border-radius: 24px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; background: #fff; }

        /* Left hero panel */
        .ua-hero { flex: 0 0 46%; background: linear-gradient(145deg, #1e40af 0%, #2563eb 45%, #0ea5e9 100%); padding: 3rem; display: flex; align-items: stretch; position: relative; overflow: hidden; }
        .ua-blob { position: absolute; border-radius: 50%; opacity: 0.15; }
        .ua-blob-1 { width: 300px; height: 300px; background: #fff; top: -80px; right: -80px; }
        .ua-blob-2 { width: 200px; height: 200px; background: #0ea5e9; bottom: -60px; left: -60px; }
        .ua-blob-3 { width: 120px; height: 120px; background: #7c3aed; top: 50%; left: 60%; opacity: 0.2; }
        .ua-hero-content { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 2rem; justify-content: space-between; width: 100%; }

        /* Brand */
        .ua-hero-brand { display: flex; align-items: center; gap: 0.75rem; }
        .ua-hero-logo { width: 44px; height: 44px; border-radius: 12px; background: rgba(255,255,255,0.2); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center; color: #fff; }
        .ua-hero-name { display: block; font-size: 1.25rem; font-weight: 800; color: #fff; letter-spacing: -0.03em; }
        .ua-hero-tagline { display: block; font-size: 0.65rem; font-weight: 600; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.12em; }

        /* Headline */
        .ua-hero-h2 { font-size: 2rem; font-weight: 800; color: #fff; letter-spacing: -0.04em; line-height: 1.2; margin: 0 0 0.75rem; }
        .ua-hero-p { font-size: 0.875rem; color: rgba(255,255,255,0.75); line-height: 1.7; margin: 0; }

        /* Feature chips */
        .ua-features { display: grid; grid-template-columns: 1fr 1fr; gap: 0.625rem; }
        .ua-feature-chip { display: flex; align-items: center; gap: 0.625rem; background: rgba(255,255,255,0.12); backdrop-filter: blur(4px); border: 1px solid rgba(255,255,255,0.18); border-radius: 12px; padding: 0.625rem 0.75rem; }
        .ua-feature-icon { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .ua-feature-label { font-size: 0.75rem; font-weight: 700; color: #fff; margin: 0; }
        .ua-feature-desc { font-size: 0.65rem; color: rgba(255,255,255,0.6); margin: 0; }

        /* Trust */
        .ua-trust { display: flex; align-items: center; gap: 0.5rem; color: rgba(255,255,255,0.6); font-size: 0.7rem; font-weight: 500; }

        /* Right panel */
        .ua-form-panel { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 3rem 2.5rem; background: #fff; position: relative; }
        .ua-form-wrap { width: 100%; max-width: 380px; display: flex; flex-direction: column; gap: 2rem; }

        /* Toggle */
        .ua-toggle { display: flex; background: #f1f5f9; border-radius: 12px; padding: 4px; gap: 4px; }
        .ua-toggle-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 0.4rem; padding: 0.6rem; border: none; border-radius: 9px; font-family: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer; background: transparent; color: #64748b; transition: all 0.2s; }
        .ua-toggle-btn.active { background: #fff; color: #2563eb; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

        /* Form header */
        .ua-form-title { font-size: 1.625rem; font-weight: 800; color: #0f172a; letter-spacing: -0.03em; margin: 0 0 0.25rem; }
        .ua-form-sub { font-size: 0.875rem; color: #64748b; margin: 0; }

        /* Form */
        .ua-form { display: flex; flex-direction: column; gap: 1.125rem; }
        .ua-field { display: flex; flex-direction: column; gap: 0.4rem; }
        .ua-label { font-size: 0.8125rem; font-weight: 600; color: #374151; }
        .ua-input-wrap { position: relative; }
        .ua-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #94a3b8; pointer-events: none; }
        .ua-input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.75rem; border: 1.5px solid #e2e8f0; border-radius: 12px; font-family: inherit; font-size: 0.9375rem; color: #0f172a; background: #fff; transition: border-color 0.2s, box-shadow 0.2s; }
        .ua-input::placeholder { color: #cbd5e1; }
        .ua-input:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        .ua-input-pwd { padding-right: 3rem; }
        .ua-eye { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); border: none; background: transparent; color: #94a3b8; cursor: pointer; padding: 4px; display: flex; transition: color 0.2s; }
        .ua-eye:hover { color: #475569; }

        /* Feedback */
        .ua-error { display: flex; align-items: flex-start; gap: 0.5rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 0.75rem 1rem; color: #dc2626; font-size: 0.8125rem; font-weight: 500; overflow: hidden; }
        .ua-success { display: flex; align-items: flex-start; gap: 0.5rem; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 0.75rem 1rem; color: #16a34a; font-size: 0.8125rem; font-weight: 500; overflow: hidden; }

        /* Submit */
        .ua-submit { display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.875rem; background: #2563eb; color: #fff; border: none; border-radius: 12px; font-family: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.2s; letter-spacing: -0.01em; }
        .ua-submit:hover:not(:disabled) { background: #1d4ed8; box-shadow: 0 8px 20px rgba(37,99,235,0.3); transform: translateY(-1px); }
        .ua-submit:disabled { opacity: 0.6; cursor: not-allowed; }

        /* Divider */
        .ua-divider { display: flex; align-items: center; gap: 1rem; color: #cbd5e1; font-size: 0.75rem; }
        .ua-divider::before, .ua-divider::after { content: ''; flex: 1; height: 1px; background: #f1f5f9; }

        /* Switch mode */
        .ua-switch { display: flex; align-items: center; justify-content: center; gap: 0.4rem; border: none; background: transparent; font-family: inherit; font-size: 0.875rem; font-weight: 600; color: #2563eb; cursor: pointer; padding: 0; transition: gap 0.2s; }
        .ua-switch:hover { gap: 0.75rem; }

        /* Footer note */
        .ua-footer-note { position: absolute; bottom: 1.25rem; font-size: 0.7rem; color: #cbd5e1; font-weight: 500; }

        /* Spin */
        @keyframes ua-spin { to { transform: rotate(360deg); } }
        .ua-spin { animation: ua-spin 0.8s linear infinite; }

        /* Responsive */
        @media (max-width: 768px) {
          .ua-root { flex-direction: column; border-radius: 16px; }
          .ua-hero { flex: none; padding: 2rem; min-height: auto; }
          .ua-hero-headline { display: none; }
          .ua-features { display: none; }
          .ua-form-panel { padding: 2rem 1.5rem; }
        }
      `}} />
    </div>
  );
};

export default UserAuth;
