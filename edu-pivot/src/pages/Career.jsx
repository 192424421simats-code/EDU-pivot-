import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { runResearchAgent } from '../services/agents';
import { ExternalLink, TrendingUp, Star, Loader, RefreshCw } from 'lucide-react';

const CAREER_DB = {
  web:  { role:'Full-Stack Dev',     desc:'Build modern web apps end to end.',         topics:['React','Node.js','TypeScript','System Design'], emoji:'🌐' },
  ai:   { role:'AI / ML Engineer',   desc:'Design and deploy intelligent models.',     topics:['Python','PyTorch','LLMs','MLOps'],             emoji:'🤖' },
  data: { role:'Data Scientist',     desc:'Extract actionable insights from data.',    topics:['Pandas','SQL','Spark','Tableau'],              emoji:'📊' },
  cloud:{ role:'Cloud Engineer',     desc:'Architect scalable cloud infrastructure.',  topics:['AWS','Kubernetes','Terraform','Docker'],       emoji:'☁️' },
  cyber:{ role:'Cybersecurity Eng.', desc:'Protect networks and digital assets.',      topics:['Pen Testing','SIEM','OSINT','Zero Trust'],    emoji:'🔐' },
  uiux: { role:'UI/UX Designer',     desc:'Create beautiful digital experiences.',     topics:['Figma','User Research','A/B Testing'],        emoji:'🎨' },
};

export default function Career() {
  const { state } = useApp();
  const { interests } = state;
  const paths = (interests || []).map(i => ({ key: i, ...CAREER_DB[i] })).filter(p => p.role);
  const [researchData, setResearchData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (interests?.length) doFetch();
  }, [interests]);

  const doFetch = async () => {
    setLoading(true);
    try { setResearchData(await runResearchAgent(interests || [])); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (!paths.length) return (
    <div style={{ textAlign:'center', padding:'5rem 2rem', color:'var(--text-muted)' }}>
      <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🎯</div>
      <h2 style={{ fontFamily:'var(--font-heading)' }}>No interests selected</h2>
      <p style={{ fontSize:'0.9rem' }}>Select interests in Profile to see career paths.</p>
    </div>
  );

  return (
    <div style={{ maxWidth:'1200px', margin:'0 auto' }}>
      <h1 style={{ fontSize:'2rem', fontWeight:800, marginBottom:'0.5rem', fontFamily:'var(--font-heading)' }}>Career Paths</h1>
      <p style={{ color:'var(--text-muted)', marginBottom:'2rem', fontSize:'0.9rem' }}>AI-curated roadmaps based on your interests</p>

      {/* Path Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(270px,1fr))', gap:'1.5rem', marginBottom:'2.5rem' }}>
        {paths.map(path => (
          <div key={path.key} className="glass-card" style={{ padding:'1.5rem' }}>
            <div style={{ fontSize:'1.8rem', marginBottom:'0.75rem' }}>{path.emoji}</div>
            <h3 style={{ fontSize:'1.05rem', fontWeight:700, marginBottom:'0.25rem', fontFamily:'var(--font-heading)' }}>{path.role}</h3>
            <p style={{ color:'var(--text-muted)', fontSize:'0.82rem', marginBottom:'1rem', lineHeight:1.5 }}>{path.desc}</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
              {path.topics.map(t => (
                <span key={t} style={{ fontSize:'0.7rem', padding:'3px 9px', borderRadius:20, background:'rgba(157,78,221,0.1)', color:'#c77dff', border:'1px solid rgba(157,78,221,0.2)', fontWeight:600 }}>{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Research Agent Panel */}
      <div className="glass-card" style={{ padding:'1.5rem', marginBottom:'2rem', border:'1px solid rgba(157,78,221,0.25)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem', flexWrap:'wrap', gap:'1rem' }}>
          <div>
            <h2 style={{ fontSize:'1.1rem', fontWeight:700, display:'flex', alignItems:'center', gap:8, marginBottom:4, fontFamily:'var(--font-heading)' }}>
              <TrendingUp size={18} style={{ color:'var(--neon-teal)' }} /> Market Research Agent
            </h2>
            <p style={{ color:'var(--text-muted)', fontSize:'0.82rem', margin:0 }}>
              Real-time demand, salary &amp; free course data for <strong style={{ color:'var(--text-main)' }}>{paths[0]?.role}</strong>
            </p>
          </div>
          <button id="research-agent-btn" onClick={doFetch} disabled={loading} className="btn-primary"
            style={{ padding:'0.55rem 1.25rem', display:'flex', alignItems:'center', gap:8, fontSize:'0.85rem', opacity:loading?0.7:1 }}>
            {loading ? <><Loader size={14} style={{ animation:'spin 1s linear infinite' }} />Researching...</> : <><RefreshCw size={14} />Refresh Data</>}
          </button>
        </div>

        {loading && (
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'1.5rem 0', color:'var(--text-muted)' }}>
            <Loader size={18} style={{ animation:'spin 1s linear infinite' }} />
            <span style={{ fontSize:'0.9rem' }}>Fetching market intelligence...</span>
          </div>
        )}

        {!loading && researchData && (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:'1rem', marginBottom:'1.25rem' }}>
              {[
                { key:'demand',    label:'Market Demand', color:'var(--neon-teal)',  bg:'rgba(0,240,255,0.08)',   border:'rgba(0,240,255,0.2)' },
                { key:'avgSalary', label:'Avg Salary',    color:'#10b981',           bg:'rgba(16,185,129,0.08)',  border:'rgba(16,185,129,0.2)' },
                { key:'trend',     label:'Growth Trend',  color:'var(--neon-gold)',  bg:'rgba(251,133,0,0.08)',   border:'rgba(251,133,0,0.2)' },
              ].map(s => (
                <div key={s.key} style={{ padding:'1rem', background:s.bg, borderRadius:10, border:`1px solid ${s.border}` }}>
                  <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginBottom:6, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' }}>{s.label}</p>
                  <p style={{ fontSize:'1.1rem', fontWeight:800, color:s.color, margin:0 }}>{researchData[s.key] || '—'}</p>
                </div>
              ))}
            </div>
            {researchData.topSkills?.length > 0 && (
              <div>
                <p style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:8, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em' }}>Top Skills</p>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {researchData.topSkills.map(s => (
                    <span key={s} style={{ fontSize:'0.78rem', padding:'4px 12px', borderRadius:20, background:'rgba(251,133,0,0.1)', color:'var(--neon-gold)', border:'1px solid rgba(251,133,0,0.25)', fontWeight:600 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Free Courses */}
      <h2 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1rem', display:'flex', alignItems:'center', gap:8, fontFamily:'var(--font-heading)' }}>
        <Star size={18} style={{ color:'var(--neon-pink)' }} /> Free Courses with Certificates
      </h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(250px,1fr))', gap:'1rem' }}>
        {loading && [1,2,3].map(i => (
          <div key={i} className="glass-card" style={{ padding:'1.25rem', opacity:0.5 }}>
            <div style={{ height:16, background:'rgba(255,255,255,0.08)', borderRadius:8, marginBottom:8 }} />
            <div style={{ height:12, background:'rgba(255,255,255,0.05)', borderRadius:8, width:'60%' }} />
          </div>
        ))}
        {!loading && (researchData?.freeCourses ?? []).map((res, i) => (
          <div key={i} className="glass-card" style={{ padding:'1.25rem', display:'flex', flexDirection:'column', gap:'0.75rem', transition:'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 30px rgba(157,78,221,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}
          >
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <h3 style={{ fontSize:'0.9rem', fontWeight:700, margin:0, flex:1, lineHeight:1.4 }}>{res.title}</h3>
              <a href={res.url} target="_blank" rel="noreferrer" style={{ color:'var(--text-muted)', marginLeft:8 }}>
                <ExternalLink size={14} />
              </a>
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <span style={{ background:'rgba(16,185,129,0.12)', color:'#10b981', padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>{res.provider}</span>
              {res.free && <span style={{ background:'rgba(157,78,221,0.12)', color:'#c77dff', padding:'3px 10px', borderRadius:20, fontSize:'0.7rem', fontWeight:700 }}>Free</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
