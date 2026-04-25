import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, Clock, BookOpen, Plus, ArrowRight } from 'lucide-react';

const ALL_COURSES = [
  { id:'cyber1', title:'Ethical Hacking Bootcamp',   emoji:'🔒', desc:'Penetration testing, vulnerability assessment, CTF challenges.', hours:25, chapters:14, level:'Advanced',    interest:'cyber', free:false },
  { id:'uiux1',  title:'UI/UX with Figma',           emoji:'🎨', desc:'Design beautiful user interfaces from wireframes to prototypes.', hours:8, chapters:7,  level:'Beginner',    interest:'uiux',  free:true  },
  { id:'web1',   title:'React Mastery',              emoji:'🌐', desc:'Master React with hooks, context, performance and advanced patterns.', hours:12, chapters:8, level:'Intermediate',interest:'web',   free:false },
  { id:'ai1',    title:'Machine Learning Basics',    emoji:'🤖', desc:'Introduction to supervised and unsupervised learning models.', hours:20, chapters:10, level:'Beginner',    interest:'ai',    free:true  },
  { id:'data1',  title:'Python for Data Science',    emoji:'📊', desc:'Data wrangling, visualization and analysis with Python.', hours:16, chapters:9,  level:'Intermediate', interest:'data',  free:true  },
  { id:'cloud1', title:'AWS Cloud Fundamentals',     emoji:'☁️', desc:'Compute, storage, networking and deployment on AWS.', hours:14, chapters:7,  level:'Beginner',    interest:'cloud', free:false },
  { id:'ai2',    title:'Deep Learning with PyTorch', emoji:'🧠', desc:'Neural networks, CNNs, RNNs, and transformers.', hours:30, chapters:15, level:'Advanced',    interest:'ai',    free:false },
  { id:'web2',   title:'Frontend Architecture',      emoji:'⚡', desc:'Scale your web apps with proper design patterns.', hours:10, chapters:6,  level:'Intermediate', interest:'web',   free:true  },
  { id:'cyber2', title:'Cloud Security',             emoji:'🛡️', desc:'Secure cloud environments and IAM policies.', hours:18, chapters:9,  level:'Intermediate', interest:'cyber', free:false },
];

const FILTERS = ['All','Web Development','Data Science','AI/ML','Mobile Development','Cloud Computing','Cybersecurity','UI/UX Design','DevOps'];
const INTEREST_MAP = { 'All':null,'Web Development':'web','Data Science':'data','AI/ML':'ai','Cloud Computing':'cloud','Cybersecurity':'cyber','UI/UX Design':'uiux' };
const LEVEL_COLOR  = { Beginner:'#10b981', Intermediate:'#f59e0b', Advanced:'#ef4444' };
const LEVEL_BG     = { Beginner:'rgba(16,185,129,0.12)', Intermediate:'rgba(245,158,11,0.12)', Advanced:'rgba(239,68,68,0.12)' };

export default function Courses() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');

  const enrolledIds = Object.keys(state.courses ?? {});

  const filtered = ALL_COURSES.filter(c => {
    const mapInterest = INTEREST_MAP[activeFilter];
    const matchFilter = !mapInterest || c.interest === mapInterest;
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const enroll = (c) => {
    dispatch({ type: 'ENROLL_COURSE', payload: { id: c.id, title: c.title, chapters: Array.from({length:c.chapters},(_,i)=>({id:`c${i}`,title:`Chapter ${i+1}`,duration:'12:00'})) } });
    navigate(`/player?course=${c.id}`);
  };

  return (
    <div>
      <h1 className="page-title">Explore Courses</h1>
      <p className="page-sub" style={{ marginBottom:'1.5rem' }}>AI-curated courses with emotion-adaptive learning &amp; real video content</p>

      {/* Search */}
      <div style={{ position:'relative', marginBottom:'1rem' }}>
        <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-xs)' }} />
        <input className="input" style={{ paddingLeft:36 }} placeholder="Search courses..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {/* Filter pills */}
      <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:4, marginBottom:'1.5rem', flexWrap:'nowrap' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setActiveFilter(f)} style={{
            padding:'0.4rem 1rem', borderRadius:20, border:'1px solid var(--border)', cursor:'pointer',
            fontFamily:'var(--font)', fontSize:'0.8rem', fontWeight:600, whiteSpace:'nowrap', transition:'var(--transition)',
            background: activeFilter===f ? 'var(--purple)' : 'transparent',
            color: activeFilter===f ? 'white' : 'var(--text-s)',
            borderColor: activeFilter===f ? 'var(--purple)' : 'var(--border)',
          }}>{f}</button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:'1.25rem' }}>
        {filtered.map(c => {
          const enrolled = enrolledIds.includes(c.id);
          return (
            <div key={c.id} className="card" style={{ overflow:'hidden' }}>
              {/* Course image area */}
              <div style={{ height:140, background:`linear-gradient(135deg, rgba(139,92,246,0.25), rgba(6,182,212,0.15))`,
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'3rem', position:'relative' }}>
                {c.emoji}
                <div style={{ position:'absolute', top:10, right:10, display:'flex', gap:4 }}>
                  {c.free && <span style={{ background:'rgba(16,185,129,0.9)', color:'white', fontSize:'0.65rem', fontWeight:700, padding:'2px 8px', borderRadius:4 }}>🔓 FREE</span>}
                  <span style={{ background:'rgba(139,92,246,0.9)', color:'white', fontSize:'0.65rem', fontWeight:700, padding:'2px 8px', borderRadius:4 }}>CERT</span>
                </div>
              </div>
              {/* Content */}
              <div style={{ padding:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                  <h3 style={{ fontWeight:700, fontSize:'0.95rem', flex:1 }}>{c.title}</h3>
                  <span style={{ background:LEVEL_BG[c.level], color:LEVEL_COLOR[c.level], fontSize:'0.68rem', fontWeight:700, padding:'3px 8px', borderRadius:4, flexShrink:0, marginLeft:8 }}>{c.level}</span>
                </div>
                <p style={{ color:'var(--text-s)', fontSize:'0.8rem', marginBottom:10, lineHeight:1.4 }}>{c.desc}</p>
                <div style={{ display:'flex', gap:12, marginBottom:12, color:'var(--text-xs)', fontSize:'0.75rem' }}>
                  <span style={{ display:'flex', alignItems:'center', gap:4 }}><Clock size={11} /> {c.hours}h</span>
                  <span style={{ display:'flex', alignItems:'center', gap:4 }}><BookOpen size={11} /> {c.chapters} chapters</span>
                </div>
                <button onClick={() => enroll(c)} style={{
                  width:'100%', padding:'0.6rem', borderRadius:8, border:'none', cursor:'pointer',
                  fontFamily:'var(--font)', fontSize:'0.875rem', fontWeight:700, transition:'var(--transition)',
                  background: enrolled ? 'linear-gradient(90deg,var(--purple),var(--purple-l))' : 'linear-gradient(90deg,var(--teal),var(--green))',
                  color:'white', display:'flex', alignItems:'center', justifyContent:'center', gap:6,
                }}>
                  {enrolled ? (<>Continue Learning <ArrowRight size={14}/></>) : (<><Plus size={14}/> Enroll Now</>)}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
