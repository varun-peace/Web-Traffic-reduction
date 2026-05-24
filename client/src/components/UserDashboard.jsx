import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Download, ExternalLink, Image as ImageIcon,
  Video, Music, LayoutGrid, RefreshCw, File
} from 'lucide-react';

/* ── Category config ─────────────────────────────── */
const CATEGORIES = [
  {
    id: 'all',
    label: 'All Files',
    icon: LayoutGrid,
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#bfdbfe',
    types: ['none', 'image', 'video', 'audio'],
  },
  {
    id: 'document',
    label: 'Documents',
    icon: FileText,
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#bfdbfe',
    types: ['none', 'document'],
  },
  {
    id: 'image',
    label: 'Images',
    icon: ImageIcon,
    color: '#059669',
    bg: '#ecfdf5',
    border: '#a7f3d0',
    types: ['image'],
  },
  {
    id: 'video',
    label: 'Videos',
    icon: Video,
    color: '#7c3aed',
    bg: '#f5f3ff',
    border: '#ddd6fe',
    types: ['video'],
  },
  {
    id: 'audio',
    label: 'Audio',
    icon: Music,
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fde68a',
    types: ['audio'],
  },
];

/* ── Helpers ─────────────────────────────────────── */
const getCategoryForItem = (item) => {
  if (item.media_type === 'image') return CATEGORIES[2];
  if (item.media_type === 'video') return CATEGORIES[3];
  if (item.media_type === 'audio') return CATEGORIES[4];
  return CATEGORIES[1]; // document / none / text-only
};

const fmt = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/* ── File Card ───────────────────────────────────── */
const FileCard = ({ item, idx }) => {
  const cat = getCategoryForItem(item);
  const Icon = cat.icon;

  return (
    <motion.article
      key={item.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25, delay: idx * 0.04 }}
      className="fc-card"
      style={{ '--cat-color': cat.color, '--cat-bg': cat.bg, '--cat-border': cat.border }}
    >
      {/* Image preview (full-width top) */}
      {item.media_type === 'image' && item.media_url && (
        <div className="fc-img-wrap">
          <img src={item.media_url} alt={item.title} className="fc-img" />
          <div className="fc-img-badge" style={{ background: cat.color }}>
            <ImageIcon size={12} />
          </div>
        </div>
      )}

      {/* Document icon preview */}
      {item.media_type === 'document' && item.media_url && (
        <div className="fc-doc-preview" style={{ background: cat.bg }}>
           <FileText size={48} style={{ color: cat.color, opacity: 0.5 }} />
        </div>
      )}

      <div className="fc-body">
        {/* Icon + title row */}
        <div className="fc-top">
          <div className="fc-icon" style={{ background: cat.bg, color: cat.color }}>
            <Icon size={20} />
          </div>
          <div className="fc-meta">
            <span className="fc-type-badge" style={{ background: cat.bg, color: cat.color, border: `1px solid ${cat.border}` }}>
              {item.media_type || 'Text'}
            </span>
            <span className="fc-date">{fmt(item.updated_at || item.created_at)}</span>
          </div>
        </div>

        <h3 className="fc-title">{item.title}</h3>
        {item.content && <p className="fc-desc">{item.content}</p>}

        {/* Video player */}
        {item.media_type === 'video' && item.media_url && (
          <div className="fc-video-wrap">
            <video controls className="fc-video" preload="metadata">
              <source src={item.media_url} />
              Your browser does not support video.
            </video>
          </div>
        )}

        {/* Audio player */}
        {item.media_type === 'audio' && item.media_url && (
          <div className="fc-audio-wrap" style={{ background: cat.bg, border: `1px solid ${cat.border}` }}>
            <Music size={20} style={{ color: cat.color, flexShrink: 0 }} />
            <audio controls className="fc-audio">
              <source src={item.media_url} />
            </audio>
          </div>
        )}

        {/* Actions */}
        <div className="fc-actions">
          {item.media_url ? (
            <a
              href={item.media_url}
              target="_blank"
              rel="noreferrer"
              className="fc-btn-download"
              download
              style={{ background: cat.color }}
            >
              <Download size={14} /> Download
            </a>
          ) : (
            <span className="fc-btn-disabled">
              <Download size={14} /> No File
            </span>
          )}
          <button className="fc-btn-ghost">
            <ExternalLink size={14} /> Details
          </button>
        </div>
      </div>
    </motion.article>
  );
};

/* ── Section (used in "All" view) ────────────────── */
const Section = ({ cat, items }) => {
  if (items.length === 0) return null;
  const Icon = cat.icon;
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon" style={{ background: cat.bg, color: cat.color }}>
          <Icon size={18} />
        </div>
        <h2 className="section-title" style={{ color: cat.color }}>{cat.label}</h2>
        <span className="section-count" style={{ background: cat.bg, color: cat.color, border: `1px solid ${cat.border}` }}>
          {items.length}
        </span>
      </div>
      <div className="section-grid">
        {items.map((item, idx) => (
          <FileCard key={item.id} item={item} idx={idx} />
        ))}
      </div>
    </div>
  );
};

/* ── Empty state ─────────────────────────────────── */
const Empty = ({ cat }) => {
  const Icon = cat.icon;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="empty-state"
    >
      <div className="empty-icon" style={{ background: cat.bg, color: cat.color }}>
        <Icon size={36} />
      </div>
      <p className="empty-title">No {cat.label} yet</p>
      <p className="empty-sub">Files uploaded by admin will appear here.</p>
    </motion.div>
  );
};

/* ── Main Dashboard ──────────────────────────────── */
const UserDashboard = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const lastCheckRef = useRef(0);
  const initialLoadDone = useRef(false);

  const fetchData = async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) setLoading(true);
      const endpoint = isInitialLoad
        ? `${import.meta.env.VITE_API_URL}/content`
        : `${import.meta.env.VITE_API_URL}/content?since=${lastCheckRef.current}`;
      const res = await fetch(endpoint);
      const data = await res.json();
      if (data.length > 0) {
        if (isInitialLoad) {
          setAnnouncements(data);
        } else {
          setAnnouncements(prev => {
            const existingIds = new Set(prev.map(a => a.id));
            const newItems = data.filter(a => !existingIds.has(a.id));
            return [...newItems, ...prev];
          });
        }
        lastCheckRef.current = new Date(data[0].updated_at).getTime();
      } else if (isInitialLoad) {
        lastCheckRef.current = Date.now();
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
        initialLoadDone.current = true;
      }
    }
  };

  useEffect(() => {
    fetchData(true);
    const interval = setInterval(async () => {
      if (!initialLoadDone.current) return;
      setIsPolling(true);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/check?since=${lastCheckRef.current}`);
        if (res.status === 200) await fetchData(false);
      } catch (err) {
        console.error('Poll error:', err);
      } finally {
        setTimeout(() => setIsPolling(false), 800);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  /* Filter logic */
  const getFiltered = (cat) => {
    if (cat.id === 'all') return announcements;
    return announcements.filter(a => cat.types.includes(a.media_type || 'none'));
  };

  /* Count per tab */
  const countFor = (cat) => getFiltered(cat).length;

  const activeCat = CATEGORIES.find(c => c.id === activeTab);
  const filtered = getFiltered(activeCat);

  return (
    <div className="user-dashboard">
      {/* ── Header ── */}
      <header className="ud-header">
        <div>
          <h1 className="ud-title">My <span className="gradient-text">Files</span></h1>
          <p className="ud-sub">Browse and download shared resources</p>
        </div>
        <div className={`sync-pill ${isPolling ? 'syncing' : ''}`}>
          <RefreshCw size={12} className={isPolling ? 'spin' : ''} />
          <span>{isPolling ? 'Syncing…' : 'Up to date'}</span>
        </div>
      </header>

      {/* ── Category Tabs ── */}
      <div className="cat-tabs">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const count = countFor(cat);
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`cat-tab ${isActive ? 'cat-tab-active' : ''}`}
              style={isActive ? { '--tab-color': cat.color, '--tab-bg': cat.bg, '--tab-border': cat.border } : {}}
            >
              <Icon size={16} />
              <span>{cat.label}</span>
              {!loading && count > 0 && (
                <span
                  className="cat-badge"
                  style={isActive ? { background: cat.color, color: '#fff' } : {}}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Content ── */}
      <div className="ud-content">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="ud-loading"
            >
              <div className="ud-spinner" />
              <p>Loading resources…</p>
            </motion.div>
          ) : activeTab === 'all' ? (
            <motion.div key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {announcements.length === 0 ? (
                <Empty cat={CATEGORIES[0]} />
              ) : (
                <div className="all-sections">
                  <Section cat={CATEGORIES[1]} items={announcements.filter(a => !a.media_type || a.media_type === 'none' || a.media_type === 'document')} />
                  <Section cat={CATEGORIES[2]} items={announcements.filter(a => a.media_type === 'image')} />
                  <Section cat={CATEGORIES[3]} items={announcements.filter(a => a.media_type === 'video')} />
                  <Section cat={CATEGORIES[4]} items={announcements.filter(a => a.media_type === 'audio')} />
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {filtered.length === 0 ? (
                <Empty cat={activeCat} />
              ) : (
                <div className="section-grid">
                  {filtered.map((item, idx) => (
                    <FileCard key={item.id} item={item} idx={idx} />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Dashboard layout */
        .user-dashboard { max-width: 1100px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; gap: 2rem; }

        /* Header */
        .ud-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
        .ud-title { font-size: 2rem; font-weight: 800; margin-bottom: 0.25rem; letter-spacing: -0.03em; color: #0f172a; }
        .ud-sub { font-size: 0.875rem; color: #64748b; }

        /* Sync pill */
        .sync-pill { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 100px; font-size: 0.75rem; font-weight: 600; color: #64748b; letter-spacing: 0.02em; transition: all 0.3s; }
        .sync-pill.syncing { background: #eff6ff; border-color: #bfdbfe; color: #2563eb; }
        .sync-pill svg { transition: transform 0.3s; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Category tabs */
        .cat-tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 0.5rem; }
        .cat-tab { display: flex; align-items: center; gap: 0.5rem; padding: 0.625rem 1rem; border-radius: 10px; border: none; cursor: pointer; font-family: inherit; font-size: 0.875rem; font-weight: 500; color: #64748b; background: transparent; transition: all 0.2s ease; white-space: nowrap; }
        .cat-tab:hover { background: #fff; color: #0f172a; box-shadow: 0 1px 4px rgba(0,0,0,0.07); }
        .cat-tab-active { background: #fff !important; color: var(--tab-color) !important; font-weight: 600; box-shadow: 0 2px 8px rgba(0,0,0,0.08) !important; }
        .cat-badge { font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 100px; background: #e2e8f0; color: #64748b; min-width: 1.4rem; text-align: center; transition: all 0.2s; }

        /* Content */
        .ud-content { min-height: 300px; }

        /* All sections */
        .all-sections { display: flex; flex-direction: column; gap: 2.5rem; }

        /* Section */
        .section { display: flex; flex-direction: column; gap: 1rem; }
        .section-header { display: flex; align-items: center; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: 2px solid #f1f5f9; }
        .section-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .section-title { font-size: 1.1rem; font-weight: 700; letter-spacing: -0.01em; flex: 1; }
        .section-count { font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 100px; }
        .section-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }

        /* File card */
        .fc-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; transition: all 0.25s ease; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .fc-card:hover { border-color: var(--cat-border, #bfdbfe); box-shadow: 0 8px 24px rgba(0,0,0,0.09); transform: translateY(-2px); }

        /* Image preview */
        .fc-img-wrap { position: relative; width: 100%; height: 180px; overflow: hidden; }
        .fc-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; display: block; }
        .fc-card:hover .fc-img { transform: scale(1.04); }
        .fc-img-badge { position: absolute; top: 10px; right: 10px; width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #fff; }

        /* Document preview */
        .fc-doc-preview { width: 100%; height: 140px; display: flex; align-items: center; justify-content: center; border-bottom: 1px solid #f1f5f9; }


        /* Card body */
        .fc-body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; flex: 1; }

        /* Top row */
        .fc-top { display: flex; align-items: center; justify-content: space-between; }
        .fc-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .fc-meta { display: flex; align-items: center; gap: 0.5rem; }
        .fc-type-badge { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 0.2rem 0.55rem; border-radius: 100px; }
        .fc-date { font-size: 0.7rem; color: #94a3b8; font-weight: 500; }

        /* Title & desc */
        .fc-title { font-size: 1rem; font-weight: 700; color: #0f172a; line-height: 1.4; letter-spacing: -0.01em; margin: 0; }
        .fc-desc { font-size: 0.8125rem; color: #64748b; line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0; }

        /* Video */
        .fc-video-wrap { border-radius: 10px; overflow: hidden; background: #0f172a; }
        .fc-video { width: 100%; display: block; max-height: 200px; }

        /* Audio */
        .fc-audio-wrap { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; border-radius: 10px; }
        .fc-audio { flex: 1; height: 36px; min-width: 0; }

        /* Actions */
        .fc-actions { display: flex; gap: 0.5rem; margin-top: auto; padding-top: 0.5rem; border-top: 1px solid #f1f5f9; }
        .fc-btn-download { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; border-radius: 8px; color: #fff; font-size: 0.8rem; font-weight: 600; text-decoration: none; font-family: inherit; transition: opacity 0.2s, transform 0.2s; }
        .fc-btn-download:hover { opacity: 0.88; transform: translateY(-1px); }
        .fc-btn-disabled { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; border-radius: 8px; background: #f1f5f9; color: #94a3b8; font-size: 0.8rem; font-weight: 600; cursor: default; }
        .fc-btn-ghost { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 0.875rem; border-radius: 8px; border: 1px solid #e2e8f0; background: transparent; color: #64748b; font-size: 0.8rem; font-weight: 500; cursor: pointer; font-family: inherit; transition: all 0.2s; }
        .fc-btn-ghost:hover { background: #f8fafc; color: #0f172a; }

        /* Empty state */
        .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; padding: 5rem 2rem; text-align: center; }
        .empty-icon { width: 80px; height: 80px; border-radius: 20px; display: flex; align-items: center; justify-content: center; }
        .empty-title { font-size: 1.1rem; font-weight: 700; color: #0f172a; }
        .empty-sub { font-size: 0.875rem; color: #94a3b8; max-width: 260px; line-height: 1.6; }

        /* Loading */
        .ud-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; padding: 5rem 2rem; color: #64748b; font-size: 0.875rem; font-weight: 500; }
        .ud-spinner { width: 36px; height: 36px; border: 3px solid #e2e8f0; border-top-color: #2563eb; border-radius: 50%; animation: spin 0.8s linear infinite; }

        /* Responsive */
        @media (max-width: 640px) {
          .cat-tabs { gap: 0.25rem; }
          .cat-tab span { display: none; }
          .cat-tab-active span { display: inline; }
          .section-grid { grid-template-columns: 1fr; }
        }
      `}} />
    </div>
  );
};

export default UserDashboard;
