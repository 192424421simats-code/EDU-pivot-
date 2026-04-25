import React, { useEffect, useState } from 'react';
import { useApp, selectFuzzyScore, selectLevel, selectDropoutRisk, selectEmotionScore, selectAvgQuizScore, selectAttendance } from '../context/AppContext';
import { Trophy } from 'lucide-react';

const BADGE_TIERS = [
  { name:'Spark',       threshold:0,    colors:['#f87171','#ef4444'] },
  { name:'Nova',        threshold:500,  colors:['#fbbf24','#f59e0b'] },
  { name:'Nebula',      threshold:1000, colors:['#34d399','#10b981'] },
  { name:'Supernova',   threshold:1500, colors:['#2dd4bf','#14b8a6'] },
  { name:'Quasar',      threshold:2500, colors:['#38bdf8','#0284c7'] },
  { name:'Pulsar',      threshold:4000, colors:['#a78bfa','#7c3aed'] },
  { name:'Singularity', threshold:6000, colors:['#f472b6','#db2777'] },
];

const FILTER_TABS = ['All','Focus','Attendance','Quiz','Assessment','Completion','Streak','Game'];

const REWARD_ICONS = [
  { id:'quiz',    label:'Tech Genius',         pts:80,  xp:16, icon:'⭐' },
  { id:'reflex',  label:'Lightning Reflex',    pts:65,  xp:13, icon:'⚡' },
  { id:'math',    label:'Math Wizard',         pts:159, xp:32, icon:'🧮' },
  { id:'memory',  label:'Memory Master',       pts:98,  xp:20, icon:'🧠' },
  { id:'chapter', label:'Quiz: Chapter 1',     pts:15,  xp:3,  icon:'📖' },
];

// 4-Segment SVG Donut
function ScoreDonut({ emotion, quiz, assessment, attendance }) {
  const R = 52, CX = 60, CY = 60;
  const circ = 2 * Math.PI * R;
  const segments = [
    { value: emotion,     color:'#8b5cf6', label:'Emotion',    weight:'20%' },
    { value: quiz,        color:'#00f0ff', label:'Quiz',       weight:'30%' },
    { value: assessment,  color:'#f59e0b', label:'Assess',     weight:'30%' },
    { value: attendance,  color:'#10b981', label:'Attend',     weight:'20%' },
  ];
  const total = emotion * 0.2 + quiz * 0.3 + assessment * 0.3 + attendance * 0.2;

  let offset = 0;
  const arcs = segments.map(s => {
    const len   = (s.value / 100) * (circ / 4);
    const dash  = `${len} ${circ - len}`;
    const start = offset;
    offset     += circ / 4;
    return { ...s, dash, start };
  });

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        {/* Track */}
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        {arcs.map((a, i) => (
          <circle key={i} cx={CX} cy={CY} r={R} fill="none"
            stroke={a.color} strokeWidth="10"
            strokeDasharray={a.dash}
            strokeDashoffset={-a.start}
            strokeLinecap="round"
            style={{ transform:'rotate(-90deg)', transformOrigin:'center', transition:'stroke-dasharray 0.8s ease' }}
          />
        ))}
        <text x={CX} y={CY - 5} textAnchor="middle" fill="white" fontSize="14" fontWeight="800">{Math.round(total)}</text>
        <text x={CX} y={CY + 10} textAnchor="middle" fill="#8b949e" fontSize="8">/ 100</text>
      </svg>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'4px 12px' }}>
        {arcs.map(a => (
          <div key={a.label} style={{ display:'flex', alignItems:'center', gap:5, fontSize:'0.7rem', color:'var(--text-muted)' }}>
            <span style={{ width:8, height:8, borderRadius:'50%', background:a.color, flexShrink:0 }} />
            {a.label} <span style={{ color:'white', fontWeight:700, marginLeft:'auto' }}>{Math.round(a.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Rewards() {
  const { state } = useApp();
  const { xp, sessions, quizScores, badges, emotions } = state;
  const level     = selectLevel(xp);
  const xpInLevel = (xp ?? 0) % 500;
  const xpPct     = Math.round((xpInLevel / 500) * 100);
  const risk      = selectDropoutRisk(state);
  const [filter, setFilter]       = useState('All');
  const [currentTier, setTier]    = useState(BADGE_TIERS[0]);

  useEffect(() => {
    const tier = BADGE_TIERS.slice().reverse().find(t => (xp ?? 0) >= t.threshold) || BADGE_TIERS[0];
    setTier(tier);
  }, [xp]);

  const emotionScore     = selectEmotionScore(emotions ?? []);
  const quizScore        = selectAvgQuizScore(quizScores ?? []);
  const attendanceScore  = selectAttendance(sessions ?? 0);
  const assessmentScore  = quizScore; // proxy

  const riskColor = risk === 'Low' ? '#10b981' : risk === 'Medium' ? '#f59e0b' : risk === 'insufficient' ? '#8b949e' : '#ef4444';

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom:'1.5rem' }}>Rewards &amp; Progress</h1>

      {/* XP Hero */}
      <div className="glass-card" style={{ padding:'1.5rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'1.5rem', flexWrap:'wrap' }}>
        <div style={{ width:70, height:70, borderRadius:16, background:`linear-gradient(135deg,${currentTier.colors[0]},${currentTier.colors[1]})`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.75rem', fontWeight:900, color:'white', flexShrink:0, boxShadow:`0 0 20px ${currentTier.colors[0]}60` }}>
          {level}
        </div>
        <div style={{ flex:1, minWidth:200 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
            <span style={{ fontSize:'1.3rem', fontWeight:800 }}>{xp ?? 0} XP</span>
            <span style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{500 - xpInLevel} XP to Level {level + 1}</span>
          </div>
          <div style={{ height:10, background:'rgba(255,255,255,0.05)', borderRadius:10, overflow:'hidden', marginBottom:8 }}>
            <div className="xp-bar-fill" style={{ height:'100%', width:`${xpPct}%`, background:`linear-gradient(90deg,${currentTier.colors[0]},${currentTier.colors[1]})`, borderRadius:10 }} />
          </div>
          <div style={{ display:'flex', gap:'1.5rem', fontSize:'0.8rem', color:'var(--text-muted)' }}>
            <span>🏆 {(badges??[]).length} rewards</span>
            <span>🔥 {sessions??0} sessions</span>
            <span style={{ color: riskColor }}>Risk: {risk === 'insufficient' ? 'N/A' : risk}</span>
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontWeight:800, fontSize:'1.1rem', background:`linear-gradient(90deg,${currentTier.colors[0]},${currentTier.colors[1]})`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            {currentTier.name}
          </div>
          <div style={{ color:'var(--text-muted)', fontSize:'0.75rem' }}>Current Rank</div>
        </div>
      </div>

      {/* 4-Segment Donut + Badges grid */}
      <div style={{ display:'grid', gridTemplateColumns:'200px 1fr', gap:'2rem', marginBottom:'2rem', alignItems:'start' }} className="responsive-grid">
        <div className="glass-card" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontWeight:700, fontSize:'0.9rem', marginBottom:'1rem', color:'var(--text-muted)' }}>Score Breakdown</h3>
          <ScoreDonut emotion={emotionScore} quiz={quizScore} assessment={assessmentScore} attendance={attendanceScore} />
        </div>

        {/* Badge Tiers */}
        <div className="glass-card" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontWeight:700, fontSize:'0.9rem', marginBottom:'1.25rem', color:'var(--text-muted)' }}>Rank Progression</h3>
          <div style={{ display:'flex', gap:'1rem', overflowX:'auto', paddingBottom:'0.5rem' }}>
            {BADGE_TIERS.map(tier => {
              const unlocked = (xp ?? 0) >= tier.threshold;
              return (
                <div key={tier.name} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, opacity: unlocked ? 1 : 0.35, minWidth:72, transition:'opacity 0.3s' }}>
                  <svg width="56" height="56" viewBox="0 0 60 60" style={{ filter: unlocked ? `drop-shadow(0 0 10px ${tier.colors[0]}80)` : 'grayscale(100%)' }}>
                    <defs>
                      <linearGradient id={`g-${tier.name}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={tier.colors[0]} />
                        <stop offset="100%" stopColor={tier.colors[1]} />
                      </linearGradient>
                    </defs>
                    <polygon points="30,5 55,20 55,40 30,55 5,40 5,20" fill={`url(#g-${tier.name})`} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                    <circle cx="30" cy="30" r="12" fill="#0b0c10" />
                    {unlocked && <circle cx="30" cy="30" r="5" fill="white" />}
                  </svg>
                  <p style={{ fontSize:'0.7rem', fontWeight:700, color: unlocked ? 'var(--text-main)' : 'var(--text-muted)', textAlign:'center', margin:0 }}>{tier.name}</p>
                  <p style={{ fontSize:'0.62rem', color:'var(--text-muted)', margin:0 }}>{tier.threshold} XP</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display:'flex', gap:8, overflowX:'auto', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        {FILTER_TABS.map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{ padding:'0.4rem 1rem', borderRadius:20, border:'none', cursor:'pointer', fontSize:'0.78rem', fontWeight:600, whiteSpace:'nowrap', transition:'all 0.2s', background: filter===t ? 'var(--neon-purple)' : 'rgba(255,255,255,0.05)', color: filter===t ? 'white' : 'var(--text-muted)' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Reward Items */}
      <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap' }}>
        {REWARD_ICONS.map((r, i) => (
          <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, width:88 }}>
            <div style={{ width:64, height:64, borderRadius:16, background:'linear-gradient(135deg,var(--neon-purple),var(--neon-pink))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', boxShadow:'0 4px 15px rgba(157,78,221,0.3)' }}>{r.icon}</div>
            <p style={{ textAlign:'center', fontSize:'0.68rem', color:'var(--text-muted)', lineHeight:1.3 }}>{r.label}</p>
            <span style={{ color:'var(--neon-purple-light)', fontSize:'0.7rem', fontWeight:700 }}>+{r.xp} XP</span>
          </div>
        ))}
        {(quizScores ?? []).map((q, i) => (
          <div key={`q-${i}`} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, width:88 }}>
            <div style={{ width:64, height:64, borderRadius:16, background:'linear-gradient(135deg,#7c3aed,#a78bfa)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem' }}>⚡</div>
            <p style={{ textAlign:'center', fontSize:'0.68rem', color:'var(--text-muted)', lineHeight:1.3 }}>Quiz {q.score}/{q.total}</p>
            <span style={{ color:'var(--neon-purple-light)', fontSize:'0.7rem', fontWeight:700 }}>+{q.score * 10} XP</span>
          </div>
        ))}
      </div>

      {REWARD_ICONS.length === 0 && (quizScores?.length ?? 0) === 0 && (
        <div style={{ textAlign:'center', padding:'3rem', color:'var(--text-muted)' }}>
          <Trophy size={40} style={{ marginBottom:12, opacity:0.3 }} />
          <p>Complete courses and games to earn rewards!</p>
        </div>
      )}
    </div>
  );
}
