import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './supabaseClient';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import AdminLogin from './components/AdminLogin';
import UserAuth from './components/UserAuth';
import { 
  Users, 
  ShieldCheck, 
  LogOut, 
  LayoutGrid,
  FileText,
  User as UserIcon,
  ChevronRight
} from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState('user'); // 'user' or 'admin'
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      subscription.unsubscribe();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    if (isAdmin && view === 'admin') {
      setIsAdmin(false);
      setView('user');
    } else {
      await supabase.auth.signOut();
      setUser(null);
    }
  };

  return (
    <div className="app-root text-text-main">
      <div className="bg-decor-container">
        <div className="bg-glow top-left"></div>
        <div className="bg-glow bottom-right"></div>
      </div>

      {/* Navigation */}
      <nav className={`nav-bar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-content flex items-center justify-between">
          <div className="brand flex items-center gap-3" onClick={() => setView('user')}>
            <div className="brand-logo flex items-center justify-center">
              <LayoutGrid size={24} className="text-slate-900" />
            </div>
          <div className="brand-text">
              <span className="brand-name">File<span>Hub</span></span>
              <p className="brand-tagline">Secure Delivery</p>
            </div>
          </div>
          
          <div className="nav-actions glass-panel flex gap-1 p-1">
            <button 
              onClick={() => setView('user')}
              className={`btn-tab ${view === 'user' ? 'active' : ''}`}
            >
              <FileText size={16} /> Files
            </button>
            
            <button 
              onClick={() => setView('admin')}
              className={`btn-tab ${view === 'admin' ? 'active' : ''}`}
            >
              <ShieldCheck size={16} /> Admin
            </button>

            {(user || isAdmin) && (
              <button onClick={handleLogout} className="btn-logout" title="Logout">
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ paddingTop: '5rem', paddingBottom: '3rem', minHeight: '70vh' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={view + (user ? 'u' : 'x') + (isAdmin ? 'a' : 'y')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {view === 'admin' ? (
              isAdmin
                ? <div className="container" style={{ paddingTop: '1rem' }}><AdminDashboard /></div>
                : <div style={{ padding: '1rem 1.5rem' }}><AdminLogin onLogin={() => setIsAdmin(true)} /></div>
            ) : (
              user
                ? <div className="container" style={{ paddingTop: '1rem' }}><UserDashboard /></div>
                : <div style={{ padding: '1rem 1.5rem' }}><UserAuth onLogin={(u) => setUser(u)} /></div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="footer-decor border-t py-12 container flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <p className="footer-copy">© 2026 FileHub Cloud</p>
          <p className="footer-copy" style={{fontWeight:400, letterSpacing:'0.03em'}}>Bandwidth Optimized Delivery</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
             <span className="footer-copy">Connection Status</span>
             <span className="footer-status">SECURE</span>
          </div>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .app-root { min-height: 100vh; position: relative; background: #f8fafc; }
        .bg-decor-container { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
        .bg-glow { position: absolute; width: 50%; height: 50%; border-radius: 50%; opacity: 0.06; filter: blur(140px); }
        .top-left { top: -15%; left: -15%; background: #2563eb; }
        .bottom-right { bottom: -15%; right: -15%; background: #0ea5e9; }
        
        .brand { cursor: pointer; display: flex; align-items: center; gap: 0.75rem; }
        .brand-logo { width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(135deg, #2563eb, #0ea5e9); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(37,99,235,0.3); }
        .brand-name { font-size: 1.25rem; font-weight: 800; color: #0f172a; letter-spacing: -0.03em; }
        .brand-name span { color: #2563eb; }
        .brand-tagline { font-size: 9px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: #94a3b8; line-height: 1; }

        .btn-logout { background: transparent; border: 1px solid #fee2e2; color: #ef4444; padding: 0.5rem 0.875rem; border-radius: 8px; cursor: pointer; transition: all 0.2s; font-size: 0.8rem; font-weight: 500; display: flex; align-items: center; gap: 0.375rem; }
        .btn-logout:hover { background: #fef2f2; border-color: #fca5a5; }
        
        .main-content { min-height: 70vh; }

        .nav-content { gap: 1.5rem; }
        .nav-actions { background: #ffffff !important; border: 1px solid #e2e8f0 !important; border-radius: 12px; padding: 0.375rem !important; gap: 0.25rem; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
        
        .footer-decor { border-color: #e2e8f0 !important; opacity: 1 !important; }
        .footer-copy { font-size: 10px; font-weight: 600; letter-spacing: 0.15em; text-transform: uppercase; color: #94a3b8; }
        .footer-status { font-size: 10px; font-weight: 700; color: #2563eb; text-transform: uppercase; letter-spacing: 0.1em; }
      `}} />
    </div>
  );
}

export default App;
