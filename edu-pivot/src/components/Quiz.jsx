import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Heart, Zap, CheckCircle } from 'lucide-react';
import './Quiz.css';

const QUESTIONS = {
  'Components': [
    { q: 'What is JSX?', opts: ['A template engine', 'JS syntax extension', 'CSS framework', 'State library'], ans: 1 },
    { q: 'Which hook manages local state?', opts: ['useEffect', 'useRef', 'useState', 'useCallback'], ans: 2 },
    { q: 'What does a functional component return?', opts: ['JSON', 'JSX', 'HTML string', 'XML'], ans: 1 },
  ],
  'State Management': [
    { q: 'Which avoids prop drilling?', opts: ['useState', 'Context API', 'useMemo', 'useRef'], ans: 1 },
    { q: 'Redux uses which pattern?', opts: ['MVC', 'Observer', 'Flux', 'Singleton'], ans: 2 },
    { q: 'What is a selector?', opts: ['An action', 'State reader fn', 'Middleware', 'Reducer'], ans: 1 },
  ],
};

const DEFAULT_Q = [
  { q: 'What is abstraction?', opts: ['Hiding complexity', 'Showing details', 'Debugging', 'Refactoring'], ans: 0 },
  { q: 'What does API stand for?', opts: ['App Protocol Interface', 'Application Programming Interface', 'Async Process Invoke', 'Auto Process Integration'], ans: 1 },
  { q: 'What is a function?', opts: ['A data type', 'Reusable code block', 'A database', 'A loop'], ans: 1 },
];

const GRID_SIZE = 15;
const INITIAL_SNAKE = [{ x: 7, y: 7 }, { x: 7, y: 8 }];
const INITIAL_DIR = { x: 0, y: -1 };

function spawnFood(snake) {
  const letters = ['A', 'B', 'C', 'D'];
  const food = [];
  letters.forEach(letter => {
    let pos;
    while (true) {
      pos = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE), id: letter };
      if (!snake.some(s => s.x === pos.x && s.y === pos.y) && !food.some(f => f.x === pos.x && f.y === pos.y)) break;
    }
    food.push(pos);
  });
  return food;
}

export default function Quiz({ courseTitle, chapterTitle, onComplete }) {
  const questions = QUESTIONS[chapterTitle] || DEFAULT_Q;
  const [idx, setIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [dir, setDir] = useState(INITIAL_DIR);
  const [food, setFood] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  
  const dirRef = useRef(dir);

  const q = questions[idx];

  // Initialize food when question changes
  useEffect(() => {
    if (!finished) setFood(spawnFood(snake));
  }, [idx, finished]);

  // Handle Input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault(); // stop page scrolling
      }
      if (['ArrowUp', 'w', 'W'].includes(e.key) && dirRef.current.y === 0) setDir({ x: 0, y: -1 });
      if (['ArrowDown', 's', 'S'].includes(e.key) && dirRef.current.y === 0) setDir({ x: 0, y: 1 });
      if (['ArrowLeft', 'a', 'A'].includes(e.key) && dirRef.current.x === 0) setDir({ x: -1, y: 0 });
      if (['ArrowRight', 'd', 'D'].includes(e.key) && dirRef.current.x === 0) setDir({ x: 1, y: 0 });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync ref for game loop
  useEffect(() => { dirRef.current = dir; }, [dir]);

  const handleAnswer = useCallback((ansIndex) => {
    setIsPaused(true);
    
    // Visually move snake head to the clicked option
    const targetFood = food.find(f => f.id.charCodeAt(0) - 65 === ansIndex);
    if (targetFood) {
      setSnake(prev => [{x: targetFood.x, y: targetFood.y}, ...prev.slice(0, -1)]);
    }

    if (ansIndex === q.ans) {
      setScore(s => s + 10);
      if (idx < questions.length - 1) {
        setTimeout(() => {
          setIdx(i => i + 1);
          setSnake(INITIAL_SNAKE);
          setDir(INITIAL_DIR);
          setIsPaused(false);
        }, 1000);
      } else {
        setTimeout(() => setFinished(true), 1000);
      }
    } else {
      setLives(l => l - 1);
      if (lives <= 1) {
        setTimeout(() => setFinished(true), 1000);
      } else {
        setTimeout(() => {
          setSnake(INITIAL_SNAKE);
          setDir(INITIAL_DIR);
          setIsPaused(false);
        }, 1000);
      }
    }
  }, [idx, q, lives, questions.length]);

  // Game Loop
  useEffect(() => {
    if (finished || isPaused) return;

    const moveSnake = () => {
      setSnake(prev => {
        const head = { ...prev[0] };
        head.x += dirRef.current.x;
        head.y += dirRef.current.y;

        // Wrap around walls
        if (head.x < 0) head.x = GRID_SIZE - 1;
        if (head.x >= GRID_SIZE) head.x = 0;
        if (head.y < 0) head.y = GRID_SIZE - 1;
        if (head.y >= GRID_SIZE) head.y = 0;

        // Check self collision
        if (prev.some(s => s.x === head.x && s.y === head.y)) {
          handleAnswer(-1); // wrong answer trigger
          return prev;
        }

        const newSnake = [head, ...prev];
        
        // Check food collision
        const eatenFood = food.find(f => f.x === head.x && f.y === head.y);
        if (eatenFood) {
          const charCode = eatenFood.id.charCodeAt(0) - 65; // A=0, B=1, etc.
          handleAnswer(charCode);
          // Keep tail (grow)
        } else {
          newSnake.pop(); // Remove tail
        }
        
        return newSnake;
      });
    };

    const interval = setInterval(moveSnake, 180);
    return () => clearInterval(interval);
  }, [dir, food, finished, isPaused, handleAnswer]);

  if (finished) {
    return (
      <div className="quiz-overlay">
        <div className="quiz-modal glass-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <CheckCircle size={52} color="var(--neon-teal)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Quiz Complete!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>You scored {score} points.</p>
          <button className="btn-primary" style={{ width: '100%', padding: '12px' }} onClick={() => onComplete(score/10, questions.length)}>
            Continue Module
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-overlay">
      <div className="quiz-modal glass-card" style={{ maxWidth: '800px', width: '90%' }}>
        
        {/* Header matching screenshot 3 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ width: 40, height: 40, background: 'var(--neon-pink)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={22} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Mid-Session Quiz!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Based on what you just learned</p>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[...Array(3)].map((_, i) => (
              <Heart key={i} size={20} fill={i < lives ? 'var(--neon-pink)' : 'transparent'} color={i < lives ? 'var(--neon-pink)' : 'var(--text-muted)'} />
            ))}
          </div>
          <span style={{ color: 'var(--neon-purple-light)', fontWeight: 700 }}>Q{idx + 1}/{questions.length}</span>
          <span style={{ background: 'rgba(157, 78, 221, 0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
            {score} pts
          </span>
        </div>

        {/* Question Box */}
        <div className="glass-card" style={{ padding: '1rem 1.5rem', textAlign: 'center', marginBottom: '1.5rem', background: '#1a1b2a', border: '1px solid var(--border-hover)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>{q.q}</h3>
        </div>

        {/* Options Row (Clickable fallbacks) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          {q.opts.map((opt, i) => {
            const letter = String.fromCharCode(65 + i);
            return (
              <button key={i} onClick={() => handleAnswer(i)} disabled={isPaused} className="glass-card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', border: '1px solid var(--border-color)', background: 'transparent', color: '#fff', textAlign: 'left' }}>
                <span style={{ width: 24, height: 24, borderRadius: '50%', background: i===0?'#3b82f6':i===1?'#a855f7':i===2?'#f97316':'#ec4899', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                  {letter}
                </span>
                <span style={{ fontSize: '0.9rem' }}>{opt}</span>
              </button>
            )
          })}
        </div>

        {/* Snake Grid */}
        <div style={{ width: '100%', aspectRatio: '1/1', maxWidth: '400px', margin: '0 auto', background: '#111218', borderRadius: '12px', position: 'relative', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
          {/* Grid Background Dots */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: `${100/GRID_SIZE}% ${100/GRID_SIZE}%` }} />
          
          {/* Food */}
          {food.map(f => {
             const i = f.id.charCodeAt(0) - 65;
             const color = i===0?'#3b82f6':i===1?'#a855f7':i===2?'#f97316':'#ec4899';
             return (
               <div key={f.id} style={{ position: 'absolute', left: `${(f.x / GRID_SIZE) * 100}%`, top: `${(f.y / GRID_SIZE) * 100}%`, width: `${100/GRID_SIZE}%`, height: `${100/GRID_SIZE}%`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <div style={{ width: '80%', height: '80%', borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 800, color: '#fff' }}>
                   {f.id}
                 </div>
               </div>
             );
          })}

          {/* Snake */}
          {snake.map((s, index) => {
             const isHead = index === 0;
             return (
               <div key={index} style={{ position: 'absolute', left: `${(s.x / GRID_SIZE) * 100}%`, top: `${(s.y / GRID_SIZE) * 100}%`, width: `${100/GRID_SIZE}%`, height: `${100/GRID_SIZE}%`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <div style={{ width: '90%', height: '90%', borderRadius: isHead ? '6px' : '4px', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   {isHead && <div style={{ width: '40%', height: '40%', background: '#fff', borderRadius: '50%' }} />}
                 </div>
               </div>
             );
          })}
          
          {isPaused && lives <= 0 && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>GAME OVER</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
