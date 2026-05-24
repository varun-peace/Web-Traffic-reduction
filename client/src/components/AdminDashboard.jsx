import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../supabaseClient';
import {
  Upload, Plus, FileText, Image as ImageIcon,
  Video, Music, Loader2, CheckCircle2,
  AlertCircle, X, FileType, ChevronRight,
  Sparkles, LayoutGrid, Paperclip, CloudUpload,
  File, Shield, Zap, Info
} from 'lucide-react';

/* ── Media type definitions ─────────────────────── */
const MEDIA_TYPES = [
  {
    id: 'none',
    label: 'Text Only',
    desc: 'Announcement with no file',
    icon: FileText,
    color: '#64748b',
    bg: '#f8fafc',
    border: '#e2e8f0',
    activeBg: '#f1f5f9',
    accept: '',
  },
  {
    id: 'document',
    label: 'Document',
    desc: 'PDF, DOC, DOCX, PPT, XLS…',
    icon: File,
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#bfdbfe',
    activeBg: '#dbeafe',
    accept: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv',
  },
  {
    id: 'image',
    label: 'Image',
    desc: 'PNG, JPG, GIF, WebP, SVG',
    icon: ImageIcon,
    color: '#059669',
    bg: '#ecfdf5',
    border: '#a7f3d0',
    activeBg: '#d1fae5',
    accept: 'image/*',
  },
  {
    id: 'video',
    label: 'Video',
    desc: 'MP4, MOV, WebM, AVI',
    icon: Video,
    color: '#7c3aed',
    bg: '#f5f3ff',
    border: '#ddd6fe',
    activeBg: '#ede9fe',
    accept: 'video/*',
  },
  {
    id: 'audio',
    label: 'Audio',
    desc: 'MP3, WAV, OGG, FLAC',
    icon: Music,
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fde68a',
    activeBg: '#fef3c7',
    accept: 'audio/*',
  },
];

/* ── Drag-and-drop file zone ─────────────────────── */
const DropZone = ({ mediaType, mediaFiles, onFilesChange }) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const cat = MEDIA_TYPES.find(m => m.id === mediaType) || MEDIA_TYPES[0];

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesChange([...mediaFiles, ...files]);
    }
  };

  const handleInputChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onFilesChange([...mediaFiles, ...files]);
      e.target.value = null; // reset so same files can be selected again
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const removeFile = (e, index) => {
    e.stopPropagation();
    const newArr = [...mediaFiles];
    newArr.splice(index, 1);
    onFilesChange(newArr);
  };

  return (
    <div
      className={`drop-zone ${dragging ? 'dragging' : ''} ${mediaFiles.length > 0 ? 'has-file' : ''}`}
      style={{
        '--dz-color': cat.color,
        '--dz-bg': dragging ? cat.activeBg : cat.bg,
        '--dz-border': dragging ? cat.color : cat.border,
      }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={cat.accept}
        className="dz-input"
        onChange={handleInputChange}
      />

      <AnimatePresence mode="wait">
        {mediaFiles.length > 0 ? (
          <motion.div
            key="files"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="dz-files-list"
          >
            {mediaFiles.map((file, idx) => (
              <div key={idx} className="dz-file-info">
                <div className="dz-file-icon" style={{ background: cat.bg, color: cat.color }}>
                  <cat.icon size={18} />
                </div>
                <div className="dz-file-details">
                  <p className="dz-file-name">{file.name}</p>
                  <p className="dz-file-size">{formatSize(file.size)}</p>
                </div>
                <button
                  type="button"
                  className="dz-remove"
                  onClick={(e) => removeFile(e, idx)}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <div className="dz-add-more">
               <Plus size={14} /> Add more files
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="dz-empty"
          >
            <div className="dz-upload-icon" style={{ color: cat.color }}>
              <CloudUpload size={32} />
            </div>
            <p className="dz-title">Drop files here</p>
            <p className="dz-sub">or <span style={{ color: cat.color, fontWeight: 600 }}>click to browse</span></p>
            <p className="dz-accepts">{cat.desc}</p>
            <p className="dz-bulk-badge" style={{ marginTop: '8px', fontSize: '0.7rem', color: cat.color, background: cat.activeBg, padding: '2px 8px', borderRadius: '10px' }}>Bulk upload supported</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Main Admin Dashboard ────────────────────────── */
const AdminDashboard = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaType, setMediaType] = useState('none');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState({ type: '', message: '' });
  
  // New: Manage Uploads state
  const [uploads, setUploads] = useState([]);
  const [loadingUploads, setLoadingUploads] = useState(false);

  // Fetch uploads on mount
  React.useEffect(() => {
    fetchUploads();
  }, []);

  const fetchUploads = async () => {
    setLoadingUploads(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/content`);
      const data = await res.json();
      setUploads(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoadingUploads(false);
    }
  };

  const handleFileUpload = async (file) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;

    let { error: uploadError } = await supabase.storage
      .from('media')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('media')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Are you sure you want to delete this file? This cannot be undone.')) return;

    try {
      // 1. Delete from Storage if it has a file
      if (item.media_url) {
        const fileName = item.media_url.split('/').pop().split('?')[0];
        await supabase.storage.from('media').remove([fileName]);
      }

      // 2. Delete from Database
      const res = await fetch(`${import.meta.env.VITE_API_URL}/content/${item.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error('Failed to delete from database');

      // 3. Update UI
      setUploads(prev => prev.filter(u => u.id !== item.id));
      setStatus({ type: 'success', message: '✓ Content deleted successfully.' });
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', message: 'Could not delete: ' + err.message });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    setUploadProgress(0);
    setStatus({ type: '', message: '' });

    try {
      if (mediaType !== 'none' && mediaFiles.length > 0) {
        let completed = 0;
        let total = mediaFiles.length;
        let newUploads = [];

        // Upload files sequentially
        for (const file of mediaFiles) {
          const media_url = await handleFileUpload(file);
          const response = await fetch(`${import.meta.env.VITE_API_URL}/content`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content, media_url, media_type: mediaType }),
          });

          if (!response.ok) throw new Error('Failed to publish database record.');
          
          const newItem = await response.json();
          newUploads.unshift(newItem);
          
          completed++;
          setUploadProgress(Math.floor((completed / total) * 100));
        }

        setStatus({ type: 'success', message: `✓ Published ${total} file(s) successfully.` });
        setUploads(prev => [...newUploads, ...prev]);

      } else {
        // Text-only announcement
        const progressInterval = setInterval(() => {
          setUploadProgress(p => Math.min(p + 20, 90));
        }, 100);

        const response = await fetch(`${import.meta.env.VITE_API_URL}/content`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, media_url: '', media_type: 'none' }),
        });

        if (!response.ok) throw new Error('Failed to publish text update.');

        clearInterval(progressInterval);
        const newItem = await response.json();
        setUploadProgress(100);
        setStatus({ type: 'success', message: '✓ Published successfully.' });
        setUploads(prev => [newItem, ...prev]);
      }

      setTitle('');
      setContent('');
      setMediaFiles([]);
      setMediaType('none');
      setTimeout(() => setUploadProgress(0), 1500);

    } catch (error) {
      setUploadProgress(0);
      setStatus({ type: 'error', message: error.message || 'An error occurred.' });
    } finally {
      setUploading(false);
    }
  };

  const activeCat = MEDIA_TYPES.find(m => m.id === mediaType) || MEDIA_TYPES[0];
  const canSubmit = title.trim() && !uploading;

  return (
    <div className="ap-root">

      {/* ── Page Header ── */}
      <div className="ap-header">
        <div className="ap-header-left">
          <div className="ap-header-icon">
            <Shield size={22} />
          </div>
          <div>
            <h1 className="ap-title">Admin <span className="gradient-text">Portal</span></h1>
            <p className="ap-subtitle">Publish and manage documents for all users</p>
          </div>
        </div>
        <div className="ap-live-badge">
          <span className="ap-live-dot" />
          Live Portal
        </div>
      </div>

      <div className="ap-layout">

        {/* ── Left: Upload Form & Management ── */}
        <div className="ap-form-col">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="ap-card"
          >
            <div className="ap-card-header">
              <CloudUpload size={18} style={{ color: '#2563eb' }} />
              <span>New Upload</span>
            </div>

            <form onSubmit={handleSubmit} className="ap-form">

              {/* Title */}
              <div className="ap-field">
                <label className="ap-label">Title <span className="ap-required">*</span></label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="ap-input"
                  placeholder="e.g. Monthly Report, Lecture Notes…"
                  required
                />
              </div>

              {/* Description */}
              <div className="ap-field">
                <label className="ap-label">Description</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="ap-input ap-textarea"
                  placeholder="Add context or details about this file…"
                />
              </div>

              {/* Media Type Cards */}
              <div className="ap-field">
                <label className="ap-label">Content Type</label>
                <div className="ap-type-grid">
                  {MEDIA_TYPES.map((mt) => {
                    const isActive = mediaType === mt.id;
                    const Icon = mt.icon;
                    return (
                      <button
                        key={mt.id}
                        type="button"
                        onClick={() => { setMediaType(mt.id); setMediaFiles([]); }}
                        className={`ap-type-card ${isActive ? 'active' : ''}`}
                        style={isActive ? {
                          '--tc-color': mt.color,
                          '--tc-bg': mt.activeBg,
                          '--tc-border': mt.color,
                        } : {}}
                      >
                        <div
                          className="ap-type-icon"
                          style={{ background: isActive ? mt.activeBg : mt.bg, color: mt.color }}
                        >
                          <Icon size={18} />
                        </div>
                        <span className="ap-type-label">{mt.label}</span>
                        {isActive && (
                          <motion.div
                            layoutId="type-indicator"
                            className="ap-type-check"
                            style={{ background: mt.color }}
                          >
                            <CheckCircle2 size={10} />
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Drop Zone */}
              <AnimatePresence>
                {mediaType !== 'none' && (
                  <motion.div
                    className="ap-field"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <label className="ap-label">
                      Upload {activeCat.label}
                      <span className="ap-label-hint">{activeCat.desc}</span>
                    </label>
                    <DropZone
                      mediaType={mediaType}
                      mediaFiles={mediaFiles}
                      onFilesChange={setMediaFiles}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Progress bar */}
              <AnimatePresence>
                {uploadProgress > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="ap-progress-wrap"
                  >
                    <div className="ap-progress-bar">
                      <motion.div
                        className="ap-progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <span className="ap-progress-label">{uploadProgress < 100 ? 'Uploading…' : 'Done!'} {uploadProgress}%</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Status Toast */}
              <AnimatePresence>
                {status.message && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`ap-toast ${status.type}`}
                  >
                    {status.type === 'success'
                      ? <CheckCircle2 size={16} />
                      : <AlertCircle size={16} />}
                    <p className="ap-toast-msg">{status.message}</p>
                    <button type="button" className="ap-toast-close" onClick={() => setStatus({ type: '', message: '' })}>
                      <X size={14} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button
                type="submit"
                disabled={!canSubmit}
                className="ap-submit"
                style={canSubmit ? { '--btn-color': activeCat.color } : {}}
              >
                {uploading ? (
                  <><Loader2 size={18} className="ap-spin" /> Publishing…</>
                ) : (
                  <><CloudUpload size={18} /> Publish Now</>
                )}
              </button>

            </form>
          </motion.div>

          {/* Manage section */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="ap-card ap-manage-card"
          >
            <div className="ap-card-header">
              <LayoutGrid size={18} style={{ color: '#7c3aed' }} />
              <span>Recently Published</span>
            </div>
            
            <div className="ap-manage-list">
              {loadingUploads ? (
                <div className="ap-loading-center"><Loader2 className="ap-spin" /></div>
              ) : uploads.length === 0 ? (
                <div className="ap-empty-state">No files uploaded yet.</div>
              ) : (
                uploads.map(item => {
                  const Icon = MEDIA_TYPES.find(m => m.id === item.media_type)?.icon || FileText;
                  return (
                    <div key={item.id} className="ap-manage-row">
                      <div className="am-row-icon" style={{ background: '#f1f5f9' }}>
                         <Icon size={16} />
                      </div>
                      <div className="am-row-content">
                        <span className="am-title">{item.title}</span>
                        <span className="am-date">{new Date(item.updated_at).toLocaleDateString()} • {item.media_type}</span>
                      </div>
                      <button 
                        onClick={() => handleDelete(item)}
                        className="am-delete-btn"
                        title="Delete from project"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>

        {/* ── Right: Sidebar ── */}
        <div className="ap-sidebar">

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="ap-card ap-stat-card"
          >
            <div className="ap-card-header">
              <Zap size={16} style={{ color: '#d97706' }} />
              <span>Supported Formats</span>
            </div>
            <div className="ap-format-list">
              {MEDIA_TYPES.filter(m => m.id !== 'none').map(mt => {
                const Icon = mt.icon;
                return (
                  <div key={mt.id} className="ap-format-row">
                    <div className="ap-format-icon" style={{ background: mt.bg, color: mt.color }}>
                      <Icon size={14} />
                    </div>
                    <div className="ap-format-info">
                      <span className="ap-format-name">{mt.label}</span>
                      <span className="ap-format-exts">{mt.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="ap-card"
          >
            <div className="ap-card-header">
              <Info size={16} style={{ color: '#2563eb' }} />
              <span>Publishing Tips</span>
            </div>
            <ul className="ap-tips">
              <li><ChevronRight size={12} /> Files are immediately visible to users.</li>
              <li><ChevronRight size={12} /> The "Delete" button removes both the entry and storage file.</li>
              <li><ChevronRight size={12} /> Use "Text Only" for simple announcements.</li>
              <li><ChevronRight size={12} /> Max recommended file size: <strong>50 MB</strong>.</li>
            </ul>
          </motion.div>

        </div>
      </div>

      {/* ── All Styles ── */}
      <style dangerouslySetInnerHTML={{ __html: `
        /* Root */
        .ap-root { width: 100%; max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 2rem; }

        /* Header */
        .ap-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
        .ap-header-left { display: flex; align-items: center; gap: 1rem; }
        .ap-header-icon { width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(135deg, #2563eb, #0ea5e9); display: flex; align-items: center; justify-content: center; color: #fff; box-shadow: 0 6px 18px rgba(37,99,235,0.3); flex-shrink: 0; }
        .ap-title { font-size: 1.875rem; font-weight: 800; letter-spacing: -0.03em; color: #0f172a; margin: 0 0 0.1rem; }
        .ap-subtitle { font-size: 0.875rem; color: #64748b; margin: 0; }
        .ap-live-badge { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 100px; font-size: 0.75rem; font-weight: 700; color: #059669; letter-spacing: 0.02em; }
        .ap-live-dot { width: 8px; height: 8px; border-radius: 50%; background: #059669; animation: pulse-dot 2s ease infinite; flex-shrink: 0; }
        @keyframes pulse-dot { 0%,100% { transform: scale(1); opacity:1; } 50% { transform: scale(1.4); opacity:0.7; } }

        /* Layout */
        .ap-layout { display: grid; grid-template-columns: 1fr 320px; gap: 1.5rem; align-items: start; }
        @media (max-width: 900px) { .ap-layout { grid-template-columns: 1fr; } }

        /* Card */
        .ap-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.05); display: flex; flex-direction: column; gap: 1.25rem; }
        .ap-card-header { display: flex; align-items: center; gap: 0.625rem; font-size: 0.875rem; font-weight: 700; color: #0f172a; padding-bottom: 1rem; border-bottom: 1px solid #f1f5f9; }

        /* Manage list */
        .ap-manage-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .ap-manage-row { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1rem; border-radius: 12px; background: #fafafa; border: 1px solid #f1f5f9; transition: transform 0.2s; }
        .ap-manage-row:hover { transform: translateX(4px); background: #f8fafc; border-color: #e2e8f0; }
        .am-row-icon { width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #64748b; }
        .am-row-content { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .am-title { font-size: 0.875rem; font-weight: 600; color: #1e293b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .am-date { font-size: 0.725rem; color: #94a3b8; font-weight: 500; }
        .am-delete-btn { width: 30px; height: 30px; border-radius: 8px; border: none; background: #fff; color: #94a3b8; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
        .am-delete-btn:hover { background: #fee2e2; color: #ef4444; transform: scale(1.1); }
        .ap-loading-center { display: flex; justify-content: center; padding: 2rem; color: #94a3b8; }
        .ap-empty-state { text-align: center; padding: 2rem; font-size: 0.875rem; color: #94a3b8; }

        /* Form */
        .ap-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .ap-field { display: flex; flex-direction: column; gap: 0.5rem; }
        .ap-label { font-size: 0.75rem; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; display: flex; align-items: center; gap: 0.625rem; }
        .ap-label-hint { font-size: 0.7rem; font-weight: 500; color: #94a3b8; text-transform: none; letter-spacing: 0; }
        .ap-required { color: #ef4444; }
        .ap-input { width: 100%; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 0.75rem 1rem; font-family: inherit; font-size: 0.9375rem; color: #0f172a; background: #fff; transition: border-color 0.2s, box-shadow 0.2s; resize: none; }
        .ap-input::placeholder { color: #cbd5e1; }
        .ap-input:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        .ap-textarea { min-height: 110px; }

        /* Type grid */
        .ap-type-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem; }
        @media (max-width: 600px) { .ap-type-grid { grid-template-columns: repeat(3, 1fr); } }
        .ap-type-card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 0.875rem 0.5rem; border: 1.5px solid #e2e8f0; border-radius: 14px; background: #fff; cursor: pointer; font-family: inherit; transition: all 0.2s ease; }
        .ap-type-card:hover { border-color: #cbd5e1; background: #f8fafc; transform: translateY(-1px); }
        .ap-type-card.active { border-color: var(--tc-border) !important; background: var(--tc-bg) !important; box-shadow: 0 4px 14px rgba(0,0,0,0.07); }
        .ap-type-icon { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
        .ap-type-label { font-size: 0.7rem; font-weight: 600; color: #475569; text-align: center; white-space: nowrap; }
        .ap-type-card.active .ap-type-label { color: var(--tc-color); font-weight: 700; }
        .ap-type-check { position: absolute; top: 6px; right: 6px; width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; }

        /* Drop zone */
        .drop-zone { border: 2px dashed var(--dz-border, #e2e8f0); background: var(--dz-bg, #f8fafc); border-radius: 16px; padding: 2rem 1.5rem; cursor: pointer; transition: all 0.25s ease; min-height: 140px; display: flex; align-items: center; justify-content: center; position: relative; }
        .drop-zone:hover, .drop-zone.dragging { border-color: var(--dz-color); box-shadow: 0 0 0 4px rgba(37,99,235,0.06); }
        .drop-zone.has-file { border-style: solid; }
        .dz-input { display: none; }
        .dz-empty { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; text-align: center; }
        .dz-upload-icon { margin-bottom: 0.25rem; opacity: 0.75; }
        .dz-title { font-size: 0.9375rem; font-weight: 600; color: #0f172a; }
        .dz-sub { font-size: 0.8125rem; color: #64748b; }
        .dz-accepts { font-size: 0.7rem; color: #94a3b8; margin-top: 0.25rem; background: #fff; padding: 0.25rem 0.75rem; border-radius: 100px; border: 1px solid #e2e8f0; }
        .dz-files-list { display: flex; flex-direction: column; gap: 0.5rem; width: 100%; max-height: 220px; overflow-y: auto; padding-right: 0.5rem; }
        .dz-files-list::-webkit-scrollbar { width: 4px; }
        .dz-files-list::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .dz-file-info { display: flex; align-items: center; gap: 1rem; width: 100%; background: #fff; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 12px; }
        .dz-file-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .dz-file-details { flex: 1; min-width: 0; }
        .dz-file-name { font-size: 0.8125rem; font-weight: 600; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0; }
        .dz-file-size { font-size: 0.7rem; color: #64748b; margin: 0.1rem 0 0; }
        .dz-remove { border: none; background: #fef2f2; color: #ef4444; width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: background 0.2s; }
        .dz-remove:hover { background: #fee2e2; }
        .dz-add-more { display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.75rem; border: 1.5px dashed #cbd5e1; border-radius: 12px; color: #64748b; font-size: 0.8125rem; font-weight: 600; cursor: pointer; transition: all 0.2s; background: rgba(255,255,255,0.5); }
        .dz-add-more:hover { border-color: #94a3b8; color: #0f172a; background: #fff; }

        /* Progress */
        .ap-progress-wrap { display: flex; flex-direction: column; gap: 0.4rem; }
        .ap-progress-bar { width: 100%; height: 6px; background: #f1f5f9; border-radius: 100px; overflow: hidden; }
        .ap-progress-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #0ea5e9); border-radius: 100px; }
        .ap-progress-label { font-size: 0.75rem; font-weight: 600; color: #64748b; text-align: right; }

        /* Toast */
        .ap-toast { display: flex; align-items: flex-start; gap: 0.75rem; padding: 1rem 1.25rem; border-radius: 14px; }
        .ap-toast.success { background: #ecfdf5; border: 1px solid #a7f3d0; color: #059669; }
        .ap-toast.error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }
        .ap-toast-msg { font-size: 0.8125rem; font-weight: 500; flex: 1; line-height: 1.5; }
        .ap-toast-close { border: none; background: transparent; cursor: pointer; color: inherit; opacity: 0.6; padding: 0; display: flex; margin-left: auto; }
        .ap-toast-close:hover { opacity: 1; }

        /* Submit button */
        .ap-submit { display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; padding: 0.9rem; border: none; border-radius: 14px; background: var(--btn-color, #94a3b8); color: #fff; font-family: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.2s ease; letter-spacing: -0.01em; }
        .ap-submit:not(:disabled):hover { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(37,99,235,0.25); }
        .ap-submit:disabled { cursor: not-allowed; opacity: 0.55; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .ap-spin { animation: spin 0.8s linear infinite; }

        /* Sidebar */
        .ap-sidebar { display: flex; flex-direction: column; gap: 1rem; }

        /* Formats list */
        .ap-format-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .ap-format-row { display: flex; align-items: center; gap: 0.75rem; }
        .ap-format-icon { width: 32px; height: 32px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .ap-format-info { display: flex; flex-direction: column; gap: 0.1rem; min-width: 0; }
        .am-format-name { font-size: 0.8125rem; font-weight: 700; color: #0f172a; }
        .ap-format-exts { font-size: 0.7rem; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* Tips */
        .ap-tips { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.625rem; }
        .ap-tips li { display: flex; align-items: flex-start; gap: 0.5rem; font-size: 0.8125rem; color: #475569; line-height: 1.5; }
        .ap-tips li svg { color: #2563eb; margin-top: 2px; flex-shrink: 0; }
      `}} />
    </div>
  );
};

export default AdminDashboard;
