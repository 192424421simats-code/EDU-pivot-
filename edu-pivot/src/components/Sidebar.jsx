import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Gamepad2, Award, Compass, UserCircle, LogOut, Brain } from 'lucide-react';
import { useApp } from '../context/AppContext';
import './Sidebar.css';

const NAV = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Courses', path: '/courses', icon: BookOpen },
  { name: 'Games', path: '/games', icon: Gamepad2 },
  { name: 'Rewards', path: '/rewards', icon: Award },
  { name: 'Career Paths', path: '/career', icon: Compass },
  { name: 'Profile', path: '/profile', icon: UserCircle },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem('edu-pivot-v2');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="rocket-icon">🚀</div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>EDU-PIVOT</h2>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Smart Learning</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {NAV.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        {/* AI Powered Widget */}
        <div className="ai-widget">
          <div className="ai-header">
            <Brain size={16} color="#c77dff" />
            <span style={{ fontWeight: 600, color: '#fff', fontSize: '0.85rem' }}>AI Powered</span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.5rem 0 0', lineHeight: 1.4 }}>
            Emotion detection active. Your learning is being optimized.
          </p>
        </div>

        {/* User Profile Summary */}
        <div className="user-profile-summary">
          <div className="user-avatar">
            {state.user?.name ? state.user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="user-info">
            <p className="user-name">{state.user?.name || 'Explorer'}</p>
            <p className="user-email">{state.user?.email || 'user@edupivot.com'}</p>
          </div>
          <button onClick={handleLogout} className="logout-btn-small" title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
