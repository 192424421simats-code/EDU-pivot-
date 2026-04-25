import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

// Generate 25 random particles
const PARTICLES = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  size:  Math.random() * 6 + 3,
  left:  Math.random() * 100,
  delay: Math.random() * 12,
  dur:   Math.random() * 8 + 8,
}));

export default function Login() {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const [tab,  setTab]  = useState('login');
  const [name, setName] = useState('');
  const [email,setEmail]= useState('');
  const [pass, setPass] = useState('');
  const [err,  setErr]  = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) { setErr('Please fill in all fields.'); return; }
    dispatch({ type: 'LOGIN', payload: { name: name.trim(), email: email.trim() } });
    navigate('/interests');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)', padding: '1rem', position: 'relative', overflow: 'hidden' }}>

      {/* Animated Particle Background */}
      <div className="particle-field">
        {PARTICLES.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              width:  p.size,
              height: p.size,
              left:   `${p.left}%`,
              animationDuration:  `${p.dur}s`,
              animationDelay:     `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Glow orbs */}
      <div style={{ position:'fixed', top:'-10%', left:'-10%', width:'50vw', height:'50vw', background:'radial-gradient(circle, rgba(157,78,221,0.18) 0%, transparent 70%)', filter:'blur(80px)', pointerEvents:'none', zIndex:1 }} />
      <div style={{ position:'fixed', bottom:'-10%', right:'-10%', width:'50vw', height:'50vw', background:'radial-gradient(circle, rgba(0,240,255,0.12) 0%, transparent 70%)', filter:'blur(80px)', pointerEvents:'none', zIndex:1 }} />

      {/* Card */}
      <div style={{ position:'relative', zIndex:2, width:'100%', maxWidth:440 }}>
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ width:60, height:60, borderRadius:18, background:'linear-gradient(135deg, var(--neon-purple), var(--neon-teal))', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', fontSize:'1.6rem', boxShadow:'0 0 30px rgba(157,78,221,0.5)' }}>🚀</div>
          <h1 style={{ fontSize:'2rem', fontWeight:800, fontFamily:'var(--font-heading)' }}>EDU-PIVOT</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginTop:4 }}>AI-powered learning that adapts to you</p>
        </div>

        <div className="glass-card" style={{ padding:'2rem', border:'1px solid rgba(157,78,221,0.2)', background:'rgba(26,27,38,0.9)', backdropFilter:'blur(20px)' }}>
          {/* Tabs */}
          <div style={{ display:'flex', gap:4, background:'rgba(255,255,255,0.04)', borderRadius:10, padding:4, marginBottom:'1.5rem' }}>
            {['login','signup'].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex:1, padding:'0.5rem', borderRadius:8, border:'none', cursor:'pointer', fontFamily:'var(--font-body)', fontWeight:600, fontSize:'0.875rem', transition:'all 0.2s', background: tab===t ? 'var(--neon-purple)' : 'transparent', color: tab===t ? 'white' : 'var(--text-muted)' }}>
                {t === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div>
              <label style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:6, display:'block' }}>
                {tab === 'signup' ? 'Full Name' : 'Your Name'}
              </label>
              <input
                id="login-name"
                style={{ width:'100%', padding:'0.7rem 1rem', background:'rgba(255,255,255,0.04)', border:'1px solid var(--border-color)', borderRadius:8, color:'var(--text-main)', fontSize:'0.9rem', outline:'none', boxSizing:'border-box', transition:'border-color 0.2s' }}
                value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name"
                onFocus={e => e.target.style.borderColor = 'rgba(157,78,221,0.5)'}
                onBlur={e  => e.target.style.borderColor = 'var(--border-color)'}
              />
            </div>
            <div>
              <label style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:6, display:'block' }}>Email</label>
              <input
                id="login-email"
                type="email" style={{ width:'100%', padding:'0.7rem 1rem', background:'rgba(255,255,255,0.04)', border:'1px solid var(--border-color)', borderRadius:8, color:'var(--text-main)', fontSize:'0.9rem', outline:'none', boxSizing:'border-box', transition:'border-color 0.2s' }}
                value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                onFocus={e => e.target.style.borderColor = 'rgba(157,78,221,0.5)'}
                onBlur={e  => e.target.style.borderColor = 'var(--border-color)'}
              />
            </div>
            <div>
              <label style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:6, display:'block' }}>Password</label>
              <input
                id="login-password"
                type="password" style={{ width:'100%', padding:'0.7rem 1rem', background:'rgba(255,255,255,0.04)', border:'1px solid var(--border-color)', borderRadius:8, color:'var(--text-main)', fontSize:'0.9rem', outline:'none', boxSizing:'border-box', transition:'border-color 0.2s' }}
                value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••"
                onFocus={e => e.target.style.borderColor = 'rgba(157,78,221,0.5)'}
                onBlur={e  => e.target.style.borderColor = 'var(--border-color)'}
              />
            </div>
            {err && <p style={{ color:'var(--neon-red)', fontSize:'0.82rem', margin:0 }}>{err}</p>}
            <button
              id="login-submit"
              type="submit"
              className="btn-primary"
              style={{ marginTop:4, padding:'0.8rem', width:'100%', fontSize:'0.95rem', fontFamily:'var(--font-body)' }}
            >
              {tab === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>
        </div>
        <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.75rem', marginTop:'1.25rem', opacity:0.6 }}>
          Powered by AI · Emotion-aware learning
        </p>
      </div>
    </div>
  );
}
