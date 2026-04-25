import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, BookOpen, Play, Trophy, Briefcase, Gamepad2, User, LogOut, Rocket, Menu, X } from 'lucide-react';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/courses',   icon: BookOpen,         label: 'Courses'   },
  { to: '/player',    icon: Play,             label: 'Player'    },
  { to: '/rewards',   icon: Trophy,           label: 'Rewards'   },
  { to: '/career',    icon: Briefcase,        label: 'Career'    },
  { to: '/games',     icon: Gamepad2,         label: 'Games'     },
  { to: '/profile',   icon: User,             label: 'Profile'   },
];

export default function Layout({ children }) {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  const initial = (state.user?.name ?? 'U')[0].toUpperCase();

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="rocket-icon"><Rocket size={18} color="white" /></div>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.1rem' }}>EDU-PIVOT</span>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="ai-widget">
            <div className="ai-header" style={{ gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--neon-purple-light)', fontWeight: 700 }}>⚡ AI Active</span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              Emotion detection & personalisation running.
            </p>
          </div>

          <div className="user-profile-summary">
            <div className="user-avatar">{initial}</div>
            <div className="user-info">
              <p className="user-name">{state.user?.name ?? 'Explorer'}</p>
              <p className="user-email">{state.user?.email ?? ''}</p>
            </div>
            <button className="logout-btn-small" onClick={logout} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Mobile topbar */}
        <div className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="rocket-icon"><Rocket size={14} color="white" /></div>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '0.95rem' }}>EDU-PIVOT</span>
          </div>
          <button className="hamburger-btn" onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <main className="app-main">
          {children}
        </main>
      </div>
    </div>
  );
}
