import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Gamepad2 } from 'lucide-react';

/* ── Word Scramble ───────────────────────────────── */
const WORDS = ['python','neural','vector','deploy','matrix','syntax','module','kernel','tensor','cipher'];
function WordScramble({ onXP }) {
  const [word,setWord]=useState('');const [scram,setScram]=useState('');const [input,setInput]=useState('');
  const [msg,setMsg]=useState('');const [score,setScore]=useState(0);const [timeLeft,setTime]=useState(60);
  const [started,setStart]=useState(false);const timerRef=useRef(null);
  const nextWord=useCallback(()=>{const w=WORDS[Math.floor(Math.random()*WORDS.length)];const s=w.split('').sort(()=>Math.random()-0.5).join('');setWord(w);setScram(s===w?s.split('').reverse().join(''):s);setInput('');setMsg('');},[]);
  const startGame=()=>{setScore(0);setTime(60);setStart(true);nextWord();timerRef.current=setInterval(()=>{setTime(t=>{if(t<=1){clearInterval(timerRef.current);setStart(false);return 0;}return t-1;});},1000);};
  const check=()=>{if(!started)return;if(input.toLowerCase()===word){const sc=score+20;setScore(sc);setMsg('✅ Correct!');onXP?.(2);setTimeout(nextWord,600);}else setMsg('❌ Try again');};
  useEffect(()=>()=>clearInterval(timerRef.current),[]);
  return (<div style={{textAlign:'center',padding:'1rem 0'}}>{!started?(<div><p style={{color:'var(--text-muted)',marginBottom:'1rem',fontSize:'0.875rem'}}>Unscramble tech words against the clock.</p>{timeLeft===0&&<p style={{fontSize:'1.1rem',fontWeight:700,marginBottom:8}}>Score: {score} pts</p>}<button onClick={startGame} style={{background:'linear-gradient(90deg,#10b981,#059669)',color:'white',padding:'0.6rem 2rem',fontSize:'0.95rem',border:'none',borderRadius:8,cursor:'pointer'}}>{timeLeft===0?'Play Again ›':'Play Now ›'}</button></div>):(<div><div style={{display:'flex',justifyContent:'space-between',marginBottom:'1rem'}}><span style={{background:'rgba(16,185,129,0.15)',color:'#10b981',padding:'4px 12px',borderRadius:20,fontSize:'0.78rem',fontWeight:700}}>Score: {score}</span><span style={{background:'rgba(239,68,68,0.15)',color:'#f87171',padding:'4px 12px',borderRadius:20,fontSize:'0.78rem',fontWeight:700}}>⏱ {timeLeft}s</span></div><p style={{fontSize:'2rem',fontWeight:900,letterSpacing:'0.3rem',color:'#a78bfa',marginBottom:'0.5rem'}}>{scram}</p><input style={{maxWidth:200,textAlign:'center',margin:'0 auto 0.5rem',display:'block',padding:'0.6rem 1rem',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'white',fontSize:'0.9rem',outline:'none',width:'100%',boxSizing:'border-box'}} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&check()} placeholder="Your answer…"/><div style={{display:'flex',gap:8,justifyContent:'center'}}><button className="btn-primary" onClick={check} style={{padding:'0.5rem 1.5rem'}}>Submit</button><button onClick={nextWord} style={{padding:'0.5rem 1.5rem',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'var(--text-muted)',cursor:'pointer'}}>Skip</button></div>{msg&&<p style={{marginTop:8,color:msg.startsWith('✅')?'#10b981':'#ef4444',fontSize:'0.9rem'}}>{msg}</p>}</div>)}</div>);
}

/* ── Type Racer ──────────────────────────────────── */
const SNIPPETS=['const greet = (name) => `Hello, ${name}!`;','function sum(a, b) { return a + b; }','import React from "react";','const arr = [1, 2, 3].map(x => x * 2);','export default function App() { return null; }'];
function TypeRacer({ onXP }) {
  const [snippet,setSnippet]=useState('');const [typed,setTyped]=useState('');const [started,setStart]=useState(false);const [wpm,setWpm]=useState(null);const startTime=useRef(null);
  const startGame=()=>{const s=SNIPPETS[Math.floor(Math.random()*SNIPPETS.length)];setSnippet(s);setTyped('');setWpm(null);setStart(true);startTime.current=null;};
  const handleType=(val)=>{if(!startTime.current)startTime.current=Date.now();setTyped(val);if(val===snippet){const mins=(Date.now()-startTime.current)/60000;const w=Math.round(snippet.split(' ').length/mins);setWpm(w);setStart(false);onXP?.(3);}};
  return (<div style={{padding:'1rem 0'}}>{!started?(<div style={{textAlign:'center'}}><p style={{color:'var(--text-muted)',marginBottom:'1rem',fontSize:'0.875rem'}}>Race against the clock typing real code snippets.</p>{wpm!==null&&<p style={{fontSize:'1.2rem',fontWeight:800,marginBottom:8,color:'#67e8f9'}}>🏁 {wpm} WPM!</p>}<button onClick={startGame} style={{background:'linear-gradient(90deg,#6366f1,#818cf8)',color:'white',padding:'0.6rem 2rem',fontSize:'0.95rem',border:'none',borderRadius:8,cursor:'pointer'}}>{wpm!==null?'Race Again ›':'Play Now ›'}</button></div>):(<div><div style={{fontFamily:'monospace',fontSize:'0.9rem',padding:'1rem',borderRadius:8,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.08)',marginBottom:'0.75rem',lineHeight:1.7}}>{snippet.split('').map((ch,i)=>(<span key={i} style={{color:i<typed.length?(typed[i]===ch?'#10b981':'#ef4444'):'var(--text-muted)'}}>{ch}</span>))}</div><input style={{width:'100%',fontFamily:'monospace',padding:'0.6rem 1rem',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'white',fontSize:'0.9rem',outline:'none',boxSizing:'border-box'}} value={typed} onChange={e=>handleType(e.target.value)} placeholder="Start typing…" autoFocus/><div style={{display:'flex',justifyContent:'space-between',marginTop:8,fontSize:'0.75rem',color:'var(--text-muted)'}}><span>{typed.length} / {snippet.length}</span><span>{Math.round((typed.length/snippet.length)*100)}%</span></div></div>)}</div>);
}

/* ── Color Flood ─────────────────────────────────── */
const COLORS=['#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'];const GS=8;
function makeGrid(){return Array.from({length:GS},()=>Array.from({length:GS},()=>COLORS[Math.floor(Math.random()*COLORS.length)]));}
function ColorFlood({ onXP }) {
  const [grid,setGrid]=useState(makeGrid);const [moves,setMoves]=useState(0);const [won,setWon]=useState(false);const maxM=20;
  const flood=(g,r,c,old,newC,vis)=>{if(r<0||r>=GS||c<0||c>=GS||vis.has(`${r},${c}`)||g[r][c]!==old)return;vis.add(`${r},${c}`);g[r][c]=newC;flood(g,r+1,c,old,newC,vis);flood(g,r-1,c,old,newC,vis);flood(g,r,c+1,old,newC,vis);flood(g,r,c-1,old,newC,vis);};
  const pick=(color)=>{if(won||moves>=maxM)return;const ng=grid.map(r=>[...r]);const old=ng[0][0];if(old===color)return;flood(ng,0,0,old,color,new Set());setGrid(ng);const m=moves+1;setMoves(m);if(ng.every(r=>r.every(cell=>cell===ng[0][0]))){setWon(true);onXP?.(5);}};
  const reset=()=>{setGrid(makeGrid());setMoves(0);setWon(false);};
  return (<div style={{textAlign:'center'}}><div style={{display:'flex',justifyContent:'space-between',marginBottom:8,fontSize:'0.8rem'}}><span style={{background:'rgba(139,92,246,0.15)',color:'#a78bfa',padding:'4px 12px',borderRadius:20,fontWeight:700}}>Moves: {moves}/{maxM}</span>{won&&<span style={{background:'rgba(16,185,129,0.15)',color:'#10b981',padding:'4px 12px',borderRadius:20,fontWeight:700}}>🎉 Won!</span>}{!won&&moves>=maxM&&<span style={{background:'rgba(239,68,68,0.15)',color:'#f87171',padding:'4px 12px',borderRadius:20,fontWeight:700}}>Try again</span>}</div><div style={{display:'inline-grid',gridTemplateColumns:`repeat(${GS},28px)`,gap:2,marginBottom:12}}>{grid.map((row,r)=>row.map((col,c)=>(<div key={`${r},${c}`} style={{width:28,height:28,borderRadius:4,background:col}}/>)))}</div><div style={{display:'flex',gap:6,justifyContent:'center',flexWrap:'wrap',marginBottom:8}}>{COLORS.map(col=>(<button key={col} onClick={()=>pick(col)} style={{width:34,height:34,borderRadius:8,border:'2px solid rgba(255,255,255,0.15)',background:col,cursor:'pointer'}}/>))}</div><button onClick={reset} style={{padding:'0.35rem 1rem',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'var(--text-muted)',cursor:'pointer',fontSize:'0.8rem'}}>Reset</button></div>);
}

/* ── Tech Quiz Blitz ─────────────────────────────── */
const QUESTIONS=[{q:'What does CSS stand for?',opts:['Cascading Style Sheets','Computer Style System','Creative Style Syntax','Content Structure System'],a:0},{q:'Which language runs in the browser?',opts:['Python','Java','JavaScript','Ruby'],a:2},{q:'What tag is used for hyperlinks?',opts:['<link>','<a>','<href>','<url>'],a:1},{q:'Correct way to declare a JS variable?',opts:['variable x = 5','var x = 5','v x = 5','x = var 5'],a:1},{q:'Which company made React?',opts:['Google','Apple','Meta','Microsoft'],a:2}];
function TechQuiz({ onXP }) {
  const [qi,setQi]=useState(0);const [score,setScore]=useState(0);const [sel,setSel]=useState(null);const [done,setDone]=useState(false);const [timer,setTimer]=useState(15);const timerRef=useRef(null);
  const next=useCallback((chosen)=>{clearInterval(timerRef.current);const correct=QUESTIONS[qi].a;if(chosen===correct){setScore(s=>s+10);onXP?.(2);}setSel(chosen);setTimeout(()=>{if(qi+1>=QUESTIONS.length)setDone(true);else{setQi(q=>q+1);setSel(null);startTimer();}},900);},[qi]);
  const startTimer=useCallback(()=>{clearInterval(timerRef.current);setTimer(15);timerRef.current=setInterval(()=>{setTimer(t=>{if(t<=1){clearInterval(timerRef.current);next(null);return 0;}return t-1;});},1000);},[next]);
  useEffect(()=>{startTimer();return()=>clearInterval(timerRef.current);},[startTimer]);
  const reset=()=>{setQi(0);setScore(0);setSel(null);setDone(false);startTimer();};
  if(done)return(<div style={{textAlign:'center',padding:'1rem 0'}}><p style={{fontSize:'1.5rem',fontWeight:800,marginBottom:4}}>🎉 {score}/{QUESTIONS.length*10}</p><p style={{color:'var(--text-muted)',marginBottom:'1rem',fontSize:'0.9rem'}}>Quiz complete!</p><button className="btn-primary" onClick={reset} style={{padding:'0.55rem 1.5rem'}}>Play Again</button></div>);
  const q=QUESTIONS[qi];
  return (<div><div style={{display:'flex',justifyContent:'space-between',marginBottom:12,fontSize:'0.8rem'}}><span style={{background:'rgba(139,92,246,0.15)',color:'#a78bfa',padding:'4px 12px',borderRadius:20,fontWeight:700}}>{qi+1}/{QUESTIONS.length}</span><span style={{background:'rgba(239,68,68,0.15)',color:'#f87171',padding:'4px 12px',borderRadius:20,fontWeight:700}}>⏱ {timer}s</span><span style={{background:'rgba(245,158,11,0.15)',color:'#fbbf24',padding:'4px 12px',borderRadius:20,fontWeight:700}}>Score: {score}</span></div><p style={{fontWeight:700,marginBottom:12,lineHeight:1.4}}>{q.q}</p><div style={{display:'flex',flexDirection:'column',gap:8}}>{q.opts.map((opt,i)=>{let bg='rgba(255,255,255,0.04)',border='rgba(255,255,255,0.08)',color='var(--text-main)';if(sel!==null){if(i===q.a){bg='rgba(16,185,129,0.2)';border='rgba(16,185,129,0.5)';color='#6ee7b7';}else if(i===sel){bg='rgba(239,68,68,0.2)';border='rgba(239,68,68,0.4)';color='#fca5a5';}}return(<button key={i} onClick={()=>sel===null&&next(i)} style={{padding:'0.7rem 1rem',borderRadius:8,border:`1px solid ${border}`,background:bg,color,cursor:sel===null?'pointer':'default',textAlign:'left',fontSize:'0.875rem',transition:'all 0.2s'}}>{String.fromCharCode(65+i)}. {opt}</button>);})}</div></div>);
}

/* ── Memory Match (3D Flip) ──────────────────────── */
const EMOJIS=['🚀','⚡','🧠','🔥','💎','🎯','🌊','🎮'];
function MemoryMatch({ onXP }) {
  const makeCards=()=>[...EMOJIS,...EMOJIS].map((e,i)=>({id:i,emoji:e,flipped:false,matched:false})).sort(()=>Math.random()-0.5);
  const [cards,setCards]=useState(makeCards);
  const [selected,setSelected]=useState([]);
  const [moves,setMoves]=useState(0);
  const [won,setWon]=useState(false);
  const [locked,setLocked]=useState(false);

  const flip=(card)=>{
    if(locked||card.flipped||card.matched||selected.length===2)return;
    const next=cards.map(c=>c.id===card.id?{...c,flipped:true}:c);
    const newSel=[...selected,card];
    setCards(next);setSelected(newSel);
    if(newSel.length===2){
      setMoves(m=>m+1);setLocked(true);
      if(newSel[0].emoji===newSel[1].emoji){
        const matched=next.map(c=>c.emoji===newSel[0].emoji?{...c,matched:true}:c);
        setTimeout(()=>{setCards(matched);setSelected([]);setLocked(false);if(matched.every(c=>c.matched)){setWon(true);onXP?.(10);}},600);
      } else {
        setTimeout(()=>{setCards(prev=>prev.map(c=>newSel.some(s=>s.id===c.id)?{...c,flipped:false}:c));setSelected([]);setLocked(false);},1000);
      }
    }
  };

  const reset=()=>{setCards(makeCards());setSelected([]);setMoves(0);setWon(false);setLocked(false);};

  return (
    <div style={{textAlign:'center'}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'1rem',fontSize:'0.8rem'}}>
        <span style={{background:'rgba(139,92,246,0.15)',color:'#a78bfa',padding:'4px 12px',borderRadius:20,fontWeight:700}}>Moves: {moves}</span>
        {won&&<span style={{background:'rgba(16,185,129,0.15)',color:'#10b981',padding:'4px 12px',borderRadius:20,fontWeight:700}}>🎉 You won!</span>}
        <button onClick={reset} style={{padding:'4px 12px',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:20,color:'var(--text-muted)',cursor:'pointer',fontSize:'0.78rem'}}>Reset</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'0.5rem',maxWidth:300,margin:'0 auto'}}>
        {cards.map(card=>(
          <div key={card.id} className={`flip-card${card.flipped||card.matched?' flipped':''}`}
            style={{width:'100%',aspectRatio:'1',cursor:card.matched?'default':'pointer'}}
            onClick={()=>flip(card)}
          >
            <div className="flip-card-inner">
              <div className="flip-card-front" style={{background:'linear-gradient(135deg,#1a1b26,#1f2233)',border:'1px solid rgba(157,78,221,0.2)'}}>
                <span style={{fontSize:'1.3rem',opacity:0.3}}>?</span>
              </div>
              <div className="flip-card-back" style={{background:card.matched?'rgba(16,185,129,0.2)':'linear-gradient(135deg,rgba(157,78,221,0.3),rgba(0,240,255,0.2))',border:`1px solid ${card.matched?'rgba(16,185,129,0.5)':'rgba(157,78,221,0.4)'}`}}>
                <span style={{fontSize:'1.4rem'}}>{card.emoji}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────── */
const GAMES=[
  {id:'word',  title:'Word Scramble',  desc:'Unscramble tech words against the clock.',          emoji:'📝',color:'#10b981',btn:'linear-gradient(90deg,#10b981,#059669)', Component:WordScramble},
  {id:'type',  title:'Type Racer',     desc:'Race against the clock typing real code snippets.',  emoji:'⌨️',color:'#6366f1',btn:'linear-gradient(90deg,#6366f1,#818cf8)', Component:TypeRacer},
  {id:'color', title:'Color Flood',    desc:'Flood the entire board with one color!',              emoji:'🎨',color:'#ec4899',btn:'linear-gradient(90deg,#ec4899,#db2777)', Component:ColorFlood},
  {id:'quiz',  title:'Tech Quiz Blitz',desc:'Answer A/B/C/D questions before the timer runs out.',emoji:'🧠',color:'#f59e0b',btn:'linear-gradient(90deg,#f59e0b,#d97706)', Component:TechQuiz},
  {id:'memory',title:'Memory Match',   desc:'Flip and match pairs — 3D card animations!',         emoji:'🃏',color:'#a78bfa',btn:'linear-gradient(90deg,#7c3aed,#a78bfa)', Component:MemoryMatch},
];

export default function Games() {
  const { dispatch } = useApp();
  const [active, setActive] = useState(null);
  const handleXP=(amt)=>dispatch({type:'ADD_XP',payload:amt*10});
  const ActiveComp=active?GAMES.find(g=>g.id===active)?.Component:null;
  const activeGame=active?GAMES.find(g=>g.id===active):null;

  useEffect(()=>{
    if(!active)return;
    const h=(e)=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();};
    window.addEventListener('keydown',h,{passive:false});
    return()=>window.removeEventListener('keydown',h);
  },[active]);

  return (
    <div>
      <h1 style={{display:'flex',alignItems:'center',gap:10,fontSize:'1.8rem',fontWeight:800,marginBottom:'0.5rem',fontFamily:'var(--font-heading)'}}>
        <Gamepad2 size={28} style={{color:'#c77dff'}} /> Learning Games
      </h1>
      <p style={{color:'var(--text-muted)',marginBottom:'2rem',fontSize:'0.9rem'}}>Play to earn XP rewards and boost your cognitive skills</p>

      {active && activeGame ? (
        <div>
          <button onClick={()=>setActive(null)} style={{marginBottom:'1.25rem',fontSize:'0.82rem',padding:'0.4rem 0.9rem',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'var(--text-muted)',cursor:'pointer'}}>← Back to Games</button>
          <div className="glass-card" style={{padding:'1.5rem',maxWidth:600}}>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:'1.25rem'}}>
              <div style={{width:44,height:44,borderRadius:12,background:`${activeGame.color}25`,border:`1px solid ${activeGame.color}50`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.3rem'}}>{activeGame.emoji}</div>
              <div><h2 style={{fontWeight:700,fontSize:'1.1rem',fontFamily:'var(--font-heading)'}}>{activeGame.title}</h2><p style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>{activeGame.desc}</p></div>
            </div>
            <ActiveComp onXP={handleXP}/>
          </div>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:'1.25rem'}}>
          {GAMES.map(g=>(
            <div key={g.id} className="glass-card" style={{padding:'1.5rem',cursor:'pointer'}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=`${g.color}60`;e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow=`0 12px 35px ${g.color}25`;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='';e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='';}}
            >
              <div style={{width:56,height:56,borderRadius:16,background:`${g.color}20`,border:`1px solid ${g.color}40`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.6rem',marginBottom:'1rem'}}>{g.emoji}</div>
              <h3 style={{fontWeight:700,fontSize:'1.05rem',marginBottom:4,fontFamily:'var(--font-heading)'}}>{g.title}</h3>
              <p style={{color:'var(--text-muted)',fontSize:'0.85rem',marginBottom:'1.25rem',lineHeight:1.4}}>{g.desc}</p>
              <button onClick={()=>setActive(g.id)} style={{width:'100%',padding:'0.65rem',borderRadius:8,border:'none',cursor:'pointer',fontSize:'0.875rem',fontWeight:700,background:g.btn,color:'white',boxShadow:`0 4px 15px ${g.color}40`,transition:'all 0.2s'}}>
                Play Now ›
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
