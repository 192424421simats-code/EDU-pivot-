import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, selectFuzzyScore, selectLevel } from '../context/AppContext';
import { Edit3, Save, TrendingUp, BookOpen, Star, CheckCircle } from 'lucide-react';

const INTEREST_LABELS = { web:'Web Development', ai:'AI/ML', data:'Data Science', cloud:'Cloud Computing', cyber:'Cybersecurity', uiux:'UI/UX Design' };

export default function Profile() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const { user, xp, interests, courses, sessions, badges, quizScores } = state;

  const level      = selectLevel(xp);
  const xpInLevel  = (xp ?? 0) % 500;
  const xpPct      = Math.round((xpInLevel / 500) * 100);
  const enrolledList = Object.values(courses ?? {});
  const completed  = enrolledList.filter(c => (c.progress??0) >= 100).length;
  const initial    = (user?.name ?? 'U')[0].toUpperCase();

  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState(user?.name ?? '');
  const [editInterests, setEditInterests] = useState(interests ?? []);

  const save = () => {
    dispatch({ type:'LOGIN', payload:{ ...user, name } });
    dispatch({ type:'SET_INTERESTS', payload: editInterests });
    setEditing(false);
  };

  const toggleInterest = (key) => {
    setEditInterests(prev => prev.includes(key) ? prev.filter(i => i !== key) : [...prev, key]);
  };

  const STATS = [
    { label:'Total XP',  value: xp??0,           icon:'⭐', color:'#8b5cf6' },
    { label:'Completed', value: completed,         icon:'✅', color:'#10b981' },
    { label:'Active',    value: enrolledList.length - completed, icon:'📖', color:'#06b6d4' },
    { label:'Streak',    value: `${sessions??0}d`, icon:'🔥', color:'#f59e0b' },
  ];

  return (
    <div style={{ maxWidth:800 }}>
      {/* Profile Hero */}
      <div className="card" style={{ padding:'1.5rem', marginBottom:'1.25rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1.25rem', flexWrap:'wrap' }}>
          {/* Avatar */}
          <div style={{ width:70, height:70, borderRadius:16, background:'linear-gradient(135deg,var(--purple),var(--pink))',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.9rem', fontWeight:800, color:'white', flexShrink:0 }}>
            {initial}
          </div>
          {/* Name & email */}
          <div style={{ flex:1, minWidth:180 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
              {editing
                ? <input className="input" value={name} onChange={e=>setName(e.target.value)} style={{ fontSize:'1.1rem', fontWeight:700, maxWidth:220, padding:'0.4rem 0.75rem' }} />
                : <h2 style={{ fontSize:'1.25rem', fontWeight:800 }}>{user?.name ?? 'Explorer'} {!editing && <Edit3 size={14} style={{ color:'var(--text-xs)', cursor:'pointer' }} onClick={() => setEditing(true)} />}</h2>
              }
            </div>
            <p style={{ color:'var(--text-s)', fontSize:'0.85rem', marginBottom:8 }}>{user?.email ?? ''}</p>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {editing ? (
                Object.keys(INTEREST_LABELS).map(key => (
                  <button key={key} onClick={() => toggleInterest(key)} className={`pill ${editInterests.includes(key) ? 'pill-purple' : 'pill-ghost'}`} style={{ cursor: 'pointer', background: editInterests.includes(key) ? 'rgba(157,78,221,0.15)' : 'rgba(255,255,255,0.05)', color: editInterests.includes(key) ? '#c77dff' : 'var(--text-muted)' }}>
                    {INTEREST_LABELS[key]}
                  </button>
                ))
              ) : (
                (interests??[]).map(i => (
                  <span key={i} className="pill pill-purple">{INTEREST_LABELS[i] ?? i}</span>
                ))
              )}
            </div>
          </div>
          {editing && (
            <button className="btn btn-primary" onClick={save} style={{ padding:'0.5rem 1.25rem' }}>
              <Save size={14} /> Save
            </button>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'1rem', marginBottom:'1.25rem' }}>
        {STATS.map(s => (
          <div key={s.label} className="card" style={{ padding:'1.25rem', textAlign:'center' }}>
            <div style={{ fontSize:'1.5rem', marginBottom:4 }}>{s.icon}</div>
            <p style={{ fontSize:'1.6rem', fontWeight:800, color:s.color }}>{s.value}</p>
            <p style={{ color:'var(--text-s)', fontSize:'0.78rem', marginTop:2 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Learning Summary */}
      <div className="card" style={{ padding:'1.5rem', marginBottom:'1.25rem', display:'flex', gap:'2rem', alignItems:'flex-start', flexWrap:'wrap' }}>
        {/* Circle progress - 4 Segment SVG Donut */}
        <div style={{ textAlign:'center', flexShrink:0 }}>
          <div style={{ position:'relative', width:90, height:90 }}>
            {/* Base track */}
            <svg width="90" height="90" style={{ transform:'rotate(-90deg)' }}>
              <circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
              {/* Emotion Segment (0-25%) */}
              <circle cx="45" cy="45" r="38" fill="none" stroke="#6d28d9" strokeWidth="8"
                strokeDasharray={`${2*Math.PI*38}`} strokeDashoffset={`${2*Math.PI*38*(1-(Math.min(25, xpPct)/100))}`}
                style={{ transition:'stroke-dashoffset 0.6s var(--ease)' }} />
              {/* Quiz Segment (25-50%) */}
              <circle cx="45" cy="45" r="38" fill="none" stroke="#06b6d4" strokeWidth="8"
                strokeDasharray={`${2*Math.PI*38}`} strokeDashoffset={`${2*Math.PI*38*(1-(Math.max(0, Math.min(25, xpPct-25))/100))}`}
                style={{ transition:'stroke-dashoffset 0.6s var(--ease)', transform: 'rotate(90deg)', transformOrigin: 'center' }} />
              {/* Assessment Segment (50-75%) */}
              <circle cx="45" cy="45" r="38" fill="none" stroke="#f59e0b" strokeWidth="8"
                strokeDasharray={`${2*Math.PI*38}`} strokeDashoffset={`${2*Math.PI*38*(1-(Math.max(0, Math.min(25, xpPct-50))/100))}`}
                style={{ transition:'stroke-dashoffset 0.6s var(--ease)', transform: 'rotate(180deg)', transformOrigin: 'center' }} />
              {/* Attendance Segment (75-100%) */}
              <circle cx="45" cy="45" r="38" fill="none" stroke="#10b981" strokeWidth="8"
                strokeDasharray={`${2*Math.PI*38}`} strokeDashoffset={`${2*Math.PI*38*(1-(Math.max(0, Math.min(25, xpPct-75))/100))}`}
                style={{ transition:'stroke-dashoffset 0.6s var(--ease)', transform: 'rotate(270deg)', transformOrigin: 'center' }} />
            </svg>
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontWeight:800, fontSize:'1rem' }}>{xpInLevel}</span>
              <span style={{ fontSize:'0.6rem', color:'var(--text-xs)' }}>/500</span>
            </div>
          </div>
          <p style={{ color:'var(--text-s)', fontSize:'0.75rem', marginTop:4 }}>Avg Progress</p>
        </div>
        {/* Summary rows */}
        <div style={{ flex:1, minWidth:160 }}>
          <h3 style={{ fontWeight:700, display:'flex', alignItems:'center', gap:6, marginBottom:'0.875rem' }}>
            <TrendingUp size={16} style={{ color:'var(--teal)' }} /> Learning Summary
          </h3>
          {[
            ['Courses enrolled', enrolledList.length, 'var(--text)'],
            ['Courses completed', completed, '#10b981'],
            ['Rewards earned', (badges??[]).length, '#f59e0b'],
            ['Current domain', (interests??[])[0] ? INTEREST_LABELS[(interests??[])[0]] : '—', 'var(--purple-l)'],
          ].map(([label, val, color]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'0.4rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.85rem' }}>
              <span style={{ color:'var(--text-s)' }}>{label}</span>
              <span style={{ fontWeight:600, color }}>{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Course History */}
      {enrolledList.length > 0 && (
        <div className="card" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontWeight:700, display:'flex', alignItems:'center', gap:6, marginBottom:'1rem' }}>
            <BookOpen size={16} style={{ color:'var(--teal)' }} /> Course History
          </h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.625rem' }}>
            {enrolledList.map(c => (
              <div key={c.id} style={{ display:'flex', alignItems:'center', gap:'0.875rem', padding:'0.75rem', borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)' }}>
                <div style={{ width:36, height:36, borderRadius:10, background:'rgba(139,92,246,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <BookOpen size={16} style={{ color:'var(--purple-l)' }} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontWeight:600, fontSize:'0.875rem' }}>{c.title}</p>
                  <p style={{ color:'var(--text-xs)', fontSize:'0.75rem' }}>Active · {c.progress??0}%</p>
                </div>
                <span className="pill pill-purple" style={{ fontSize:'0.68rem' }}>active</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
