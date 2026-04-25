import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Sparkles, Code, Brain, Database, Cloud, Shield, Layout, ArrowRight } from 'lucide-react';
import './Auth.css';

const ALL_INTERESTS = [
  { id: 'web', name: 'Web Dev', icon: Code },
  { id: 'ai', name: 'AI & ML', icon: Brain },
  { id: 'data', name: 'Data Science', icon: Database },
  { id: 'cloud', name: 'Cloud', icon: Cloud },
  { id: 'cyber', name: 'Cybersecurity', icon: Shield },
  { id: 'uiux', name: 'UI/UX Design', icon: Layout },
];

export default function Interests() {
  const { state, dispatch } = useApp();
  const [selected, setSelected] = useState(state.interests || []);
  const navigate = useNavigate();

  const toggle = (id) =>
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleContinue = () => {
    if (selected.length >= 2) {
      dispatch({ type: 'SET_INTERESTS', payload: selected });
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel interests-panel">
        <div className="auth-header">
          <div className="interests-icon-wrap">
            <Sparkles size={28} />
          </div>
          <h1 className="auth-title">
            Welcome, <span className="text-gradient">{state.user?.name}</span>
          </h1>
          <p className="auth-subtitle">Select at least 2 learning tracks to calibrate your trajectory</p>
        </div>

        <div className="interests-grid">
          {ALL_INTERESTS.map(({ id, name, icon: Icon }) => (
            <div
              key={id}
              onClick={() => toggle(id)}
              className={`interest-card ${selected.includes(id) ? 'selected' : ''}`}
            >
              <div className="interest-icon"><Icon size={32} /></div>
              <span className="interest-name">{name}</span>
            </div>
          ))}
        </div>

        <div className="interests-footer">
          <span className="interests-status">
            {selected.length < 2
              ? `Select ${2 - selected.length} more`
              : <span style={{ color: 'var(--neon-teal)' }}>Ready for liftoff!</span>}
          </span>
          <button
            onClick={handleContinue}
            disabled={selected.length < 2}
            className="btn-primary"
          >
            Launch Profile <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
