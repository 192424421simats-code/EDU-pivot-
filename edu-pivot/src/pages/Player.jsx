import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getCoursesByInterests } from '../data/mockCourses';
import { CheckCircle, Circle, Camera, CameraOff, Brain, AlertCircle, ChevronLeft, Zap, Smile, Frown, Meh, Eye } from 'lucide-react';
import Quiz from '../components/Quiz';
import './Player.css';

// Chapter → curated YouTube video IDs
const VIDEO_MAP = {
  'React MasteryComponents':                'bMknfKXIFA8',
  'React MasteryState Management':          'w7ejDZ8SWv8',
  'Frontend ArchitectureProject Structure': '1trlwmSCS_M',
  'Frontend ArchitecturePerformance':       '0fONene3OIA',
  'Machine Learning BasicsLinear Regression':'NWONeJKn6kc',
  'Machine Learning BasicsNeural Networks': 'aircAruvnKk',
  'Modern NLP SystemsEmbeddings':           'gQddtTzBcs2',
  'Modern NLP SystemsTransformers':         'SZorAJ4I-sA',
  'Data Science 101Pandas & Numpy':         'ua-CiDNNj30',
  'Data Science 101Data Visualization':     'a9UrABZq6yE',
  'Cloud InfrastructureCompute & Storage':  'bgSyhzBntXk',
  'Cloud InfrastructureNetworking':         'HiBDEQIKyqI',
  'Ethical HackingReconnaissance':          '3Kq1MIfTWCE',
  'Ethical HackingExploitation':            'fNzpcB7iRxo',
  'UI/UX PrinciplesUser Research':          'c9Wg6Cb_YlU',
  'UI/UX PrinciplesPrototyping':            'A2HFykMH1lc',
  'CourseChapter 1':                        'bMknfKXIFA8',
  'CourseChapter 2':                        'w7ejDZ8SWv8',
  'CourseChapter 3':                        '1trlwmSCS_M',
  'CourseChapter 4':                        '0fONene3OIA',
  'CourseChapter 5':                        'NWONeJKn6kc',
};

const fetchSerpApiJSONP = (q) => {
  return new Promise((resolve, reject) => {
    const callbackName = 'serpapi_callback_' + Math.round(1000000 * Math.random());
    window[callbackName] = (data) => {
      resolve(data);
      delete window[callbackName];
      document.body.removeChild(script);
    };
    const script = document.createElement('script');
    script.src = `https://serpapi.com/search.json?engine=youtube&search_query=${q}&api_key=fbf714a89586ecb66482a6f388792919&output=json&callback=${callbackName}`;
    script.onerror = () => {
      reject(new Error('JSONP request failed'));
      delete window[callbackName];
      document.body.removeChild(script);
    };
    document.body.appendChild(script);
  });
};

const FALLBACK_VIDEOS = [
  'bMknfKXIFA8', 'w7ejDZ8SWv8', '1trlwmSCS_M', '0fONene3OIA', 'NWONeJKn6kc',
  'aircAruvnKk', 'gQddtTzBcs2', 'SZorAJ4I-sA', 'ua-CiDNNj30', 'a9UrABZq6yE',
  'bgSyhzBntXk', 'HiBDEQIKyqI', '3Kq1MIfTWCE', 'fNzpcB7iRxo', 'c9Wg6Cb_YlU',
  'A2HFykMH1lc'
];

const getVideoId = async (courseTitle, chapterTitle) => {
  const mapId = VIDEO_MAP[`${courseTitle}${chapterTitle}`];
  if (mapId) return mapId;
  
  try {
    const q = encodeURIComponent(`${courseTitle} ${chapterTitle} tutorial`);
    const data = await fetchSerpApiJSONP(q);
    
    if (data.video_results?.length > 0) {
      // SerpApi returns "link", we extract the video ID
      const link = data.video_results[0].link;
      const vidMatch = link.match(/v=([^&]+)/);
      if (vidMatch) return vidMatch[1];
    }
  } catch (err) {
    console.error("YouTube Search Fallback Error:", err);
  }
  
  const hash = (courseTitle + chapterTitle).split('').reduce((a,b)=>a+b.charCodeAt(0), 0);
  return FALLBACK_VIDEOS[hash % FALLBACK_VIDEOS.length];
};

// New dark theme emotion colors matching Dashboard
const EMOTION_LIST  = ['Focused', 'Joyful', 'Frustrated', 'Not Interested'];
const EMOTION_PTS   = { 'Focused': 2, 'Joyful': 1, 'Frustrated': -1, 'Not Interested': 0 };
const EMOTION_COLOR = { 'Focused': '#6d28d9', 'Joyful': '#059669', 'Frustrated': '#dc2626', 'Not Interested': '#d97706' };
const EMOTION_BG    = { 'Focused': 'rgba(109,40,217,0.15)', 'Joyful': 'rgba(5,150,105,0.15)', 'Frustrated': 'rgba(220,38,38,0.15)', 'Not Interested': 'rgba(217,119,6,0.15)' };

let ytScriptLoaded = false;

export default function Player() {
  const [params]  = useSearchParams();
  const navigate  = useNavigate();
  const { state, dispatch } = useApp();

  const courseId    = params.get('course');
  const allCourses  = getCoursesByInterests(state.interests ?? []);
  const courseDef   = allCourses.find(c => c.id === courseId) || {
    // Fallback for generic course enrollment
    id: courseId, 
    title: courseId ? courseId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Course', 
    chapters: Array.from({length:5},(_,i)=>({id:`c${i}`,title:`Chapter ${i+1}`,duration:'12:00'}))
  };
  const courseData  = state.courses?.[courseId];

  const [chapterIdx,   setChapterIdx]   = useState(0);
  const [watchSec,     setWatchSec]     = useState(0);
  const [isPlaying,    setIsPlaying]    = useState(false);
  const [showQuiz,     setShowQuiz]     = useState(false);
  const [quizDone,     setQuizDone]     = useState(false);
  const [camActive,    setCamActive]    = useState(false);
  const [camError,     setCamError]     = useState(null);
  const [emotion,      setEmotion]      = useState(null);
  const [focusAlert,   setFocusAlert]   = useState(false);
  const [focusQuiz,    setFocusQuiz]    = useState(false);

  const playerRef      = useRef(null);
  const watchRef       = useRef(null);
  const emotionRef     = useRef(null);
  const streamRef      = useRef(null);
  const containerRef   = useRef(null);
  const videoFeedRef   = useRef(null);

  const chapter    = courseDef?.chapters?.[chapterIdx] || { title: 'Chapter 1', duration: '12:00' };
  const videoId    = getVideoId(courseDef?.title, chapter.title);

  // ── Load YT IFrame API once ───────────────────────────────────────────────
  useEffect(() => {
    if (!ytScriptLoaded) {
      const s = document.createElement('script');
      s.src   = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(s);
      ytScriptLoaded = true;
    }
    return () => {
      stopWatchTimer();
      stopEmotionPolling();
      stopCamera();
    };
  }, []);

  // ── Build / Rebuild player when chapter changes ───────────────────────────
  useEffect(() => {
    let active = true;
    const initPlayer = async () => {
      const vid = await getVideoId(courseDef?.title, chapter?.title);
      if (!active) return;
      if (!window.YT?.Player) return;
      if (playerRef.current) { try { playerRef.current.destroy(); } catch (_) {} }

      playerRef.current = new window.YT.Player('yt-player', {
        videoId: vid,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onStateChange: ({ data }) => {
            if (data === window.YT.PlayerState.PLAYING)  { setIsPlaying(true);  }
            if (data === window.YT.PlayerState.PAUSED)   { setIsPlaying(false); }
            if (data === window.YT.PlayerState.ENDED)    { setIsPlaying(false); }
          }
        }
      });
    };
    if (window.YT?.Player) initPlayer();
    else window.onYouTubeIframeAPIReady = initPlayer;

    return () => { active = false; };
  }, [courseDef?.title, chapter?.title]);

  useEffect(() => {
    setWatchSec(0);
    setQuizDone(false);
    setShowQuiz(false);
  }, [chapterIdx]);

  // ── Watch-time timer ──────────────────────────────────────────────────────
  const stopWatchTimer = () => clearInterval(watchRef.current);
  
  useEffect(() => {
    stopWatchTimer();
    if (isPlaying && !showQuiz) {
      watchRef.current = setInterval(() => {
        setWatchSec(prev => {
          const next = prev + 1;
          // We no longer auto-trigger quiz. User clicks "Take Chapter Quiz" button.
          if (next >= 120 && !quizDone) {
            return 120; // Cap at 120 until quiz is taken
          }
          return next;
        });
      }, 1000);
    }
    return stopWatchTimer;
  }, [isPlaying, showQuiz, quizDone]);

  // ── Emotion polling every 6s ──────────────────────────────────────────────
  const stopEmotionPolling = () => clearInterval(emotionRef.current);

  const [emotionKey, setEmotionKey] = useState(0);

  useEffect(() => {
    stopEmotionPolling();
    if (camActive) {
      // Simulate immediately once
      const detected = EMOTION_LIST[Math.floor(Math.random() * EMOTION_LIST.length)];
      setEmotion(detected);
      setEmotionKey(k => k + 1); // trigger animation re-render
      dispatch({ type: 'ADD_EMOTION', payload: { emotion: detected, points: EMOTION_PTS[detected] } });
      if (detected === 'Not Interested' || detected === 'Frustrated') setFocusAlert(true);

      emotionRef.current = setInterval(() => {
        const e = EMOTION_LIST[Math.floor(Math.random() * EMOTION_LIST.length)];
        setEmotion(e);
        setEmotionKey(k => k + 1);
        dispatch({ type: 'ADD_EMOTION', payload: { emotion: e, points: EMOTION_PTS[e] } });
        if (e === 'Not Interested' || e === 'Frustrated') setFocusAlert(true);
      }, 60000);
    }
    return stopEmotionPolling;
  }, [camActive]);

  // ── Camera ────────────────────────────────────────────────────────────────
  const startCamera = async () => {
    setCamError(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = s;
      setCamActive(true);
    } catch {
      setCamError('Camera permission denied.');
    }
  };

  useEffect(() => {
    if (camActive && streamRef.current && videoFeedRef.current) {
      videoFeedRef.current.srcObject = streamRef.current;
    }
  }, [camActive]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCamActive(false);
    setEmotion(null);
    stopEmotionPolling();
  };

  // ── Mark chapter complete ─────────────────────────────────────────────────
  const completeChapter = () => {
    dispatch({ type: 'COMPLETE_CHAPTER', payload: { courseId, chapterIdx } });
    
    // Persist completed specifically to localStorage per requirement
    const lsKey = `edu-${state.user?.email}-${courseId}-${chapterIdx}`;
    localStorage.setItem(lsKey, 'done');

    if (chapterIdx < (courseDef?.chapters?.length ?? 0) - 1) {
      setChapterIdx(prev => prev + 1);
    }
  };

  // ── Quiz done ─────────────────────────────────────────────────────────────
  const handleQuizDone = (score, total) => {
    dispatch({ type: 'ADD_QUIZ_SCORE', payload: { score, total, courseId, chapterIdx } });
    setQuizDone(true);
    setShowQuiz(false);
    completeChapter();
  };

  const completedSet = new Set(courseData?.completedChapters ?? []);

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {showQuiz && (
        <Quiz
          courseTitle={courseDef.title}
          chapterTitle={chapter?.title ?? ''}
          onComplete={handleQuizDone}
        />
      )}

      {focusQuiz && (
        <Quiz
          courseTitle="Focus Recovery"
          chapterTitle="Quick Challenge"
          onComplete={() => {
            setFocusQuiz(false);
            setEmotion('Focused');
            playerRef.current?.playVideo?.();
          }}
        />
      )}

      {focusAlert && !showQuiz && !focusQuiz && (
        <div className="quiz-overlay" style={{ zIndex: 1000 }}>
          <div className="quiz-modal glass-card" style={{ textAlign: 'center', padding: '3rem 2rem', maxWidth: '400px' }}>
            <div style={{ background: 'rgba(245,158,11,0.1)', width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <Brain size={40} color="#f59e0b" />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Losing Focus?</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.5 }}>
              We noticed you might be feeling <strong style={{ color: '#f59e0b' }}>{emotion}</strong>. 
              Playing a quick gamified quiz can help refresh your mind and regain focus!
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-outline" style={{ flex: 1, padding: '12px' }} onClick={() => setFocusAlert(false)}>
                Dismiss
              </button>
              <button className="btn btn-primary" style={{ flex: 1, padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }} onClick={() => { setFocusAlert(false); setFocusQuiz(true); playerRef.current?.pauseVideo?.(); }}>
                <Zap size={16} /> Play Snake Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={() => navigate('/courses')} className="btn btn-ghost" style={{ padding: '0.4rem 0.8rem' }}>
            <ChevronLeft size={16} /> Back
          </button>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{courseDef.title}</h1>
            <p style={{ color: 'var(--text-s)', fontSize: '0.85rem' }}>{chapter.title}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {emotion && (
            <span key={emotionKey} className="pulse" style={{ 
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, 
              background: EMOTION_BG[emotion], color: EMOTION_COLOR[emotion], border: `1px solid ${EMOTION_COLOR[emotion]}40`,
              fontSize: '0.85rem', fontWeight: 700 
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: EMOTION_COLOR[emotion] }} />
              {emotion}
            </span>
          )}
        </div>
      </div>

      {/* Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start', flex: 1 }}>
        {/* Left: Video */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ width: '100%', position: 'relative', paddingBottom: '56.25%', background: '#000' }} ref={containerRef}>
              <div id="yt-player" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
            </div>
            <div style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{chapter?.title}</h2>
                <p style={{ color: 'var(--text-s)', fontSize: '0.85rem' }}>Watch 120s to unlock quiz</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ color: 'var(--text-s)', fontSize: '0.85rem', fontWeight: 600 }}>
                  {watchSec}s / 120s
                </span>
                <div className="xp-track" style={{ width: 140, height: 6 }}>
                  <div className="xp-fill" style={{ width: `${Math.min((watchSec / 120) * 100, 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right: Chapter List & Emotion Detection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'sticky', top: '1.5rem' }}>
          
          {/* Emotion Detection Panel */}
          <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800, fontSize: '1.15rem', margin: 0, fontFamily: 'var(--font-heading)' }}>Emotion Detection</h3>
              <button 
                onClick={camActive ? stopCamera : startCamera}
                style={{ 
                  background: camActive ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)',
                  color: camActive ? '#10b981' : 'var(--text-s)',
                  border: 'none', padding: '8px', borderRadius: '10px', cursor: 'pointer', display: 'flex', transition: 'all 0.2s'
                }}
              >
                <Camera size={18} />
              </button>
            </div>

            {camActive ? (
              <>
                <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', background: '#000', aspectRatio: '16/9' }}>
                  <video ref={videoFeedRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(26,27,38,0.7)', backdropFilter: 'blur(6px)', color: 'white', fontSize: '0.7rem', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, background: '#10b981', borderRadius: '50%' }} /> LIVE
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-s)' }}><Zap size={12} color="#3b82f6" /> Focused</div>
                      <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{emotion === 'Focused' ? '44%' : '20%'}</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}><div style={{ height: '100%', background: '#3b82f6', borderRadius: 2, width: emotion === 'Focused' ? '44%' : '20%', transition: 'width 0.5s' }} /></div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-s)' }}><Smile size={12} color="#10b981" /> Joyful</div>
                      <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{emotion === 'Joyful' ? '28%' : '15%'}</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}><div style={{ height: '100%', background: '#10b981', borderRadius: 2, width: emotion === 'Joyful' ? '28%' : '15%', transition: 'width 0.5s' }} /></div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-s)' }}><Frown size={12} color="#ef4444" /> Frustrated</div>
                      <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{emotion === 'Frustrated' ? '18%' : '5%'}</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}><div style={{ height: '100%', background: '#ef4444', borderRadius: 2, width: emotion === 'Frustrated' ? '18%' : '5%', transition: 'width 0.5s' }} /></div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-s)' }}><Meh size={12} color="#f59e0b" /> Not Interested</div>
                      <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{emotion === 'Not Interested' ? '23%' : '10%'}</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}><div style={{ height: '100%', background: '#f59e0b', borderRadius: 2, width: emotion === 'Not Interested' ? '23%' : '10%', transition: 'width 0.5s' }} /></div>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '12px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginBottom: '1rem', fontWeight: 700, fontSize: '1rem' }}>
                    <Brain size={18} color="#c77dff" /> AI Insight
                  </div>
                  <div style={{ fontSize: '3.5rem', fontWeight: 800, color: '#00f0ff', lineHeight: 1, fontFamily: 'var(--font-heading)' }}>{emotion === 'Focused' ? '89%' : '71%'}</div>
                  <div style={{ color: 'var(--text-s)', fontSize: '0.85rem', marginBottom: '1.25rem', marginTop: '0.25rem' }}>Focus Score</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text)' }}>Great focus! Keep going 🔥</div>
                </div>
              </>
            ) : (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-s)', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                <CameraOff size={32} style={{ opacity: 0.5, margin: '0 auto 1rem' }} />
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Camera is off. Turn on to enable Emotion Detection.</p>
              </div>
            )}
          </div>

          {/* Chapter List */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1.05rem' }}>Course Content</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {courseDef.chapters.map((ch, i) => {
                const done  = completedSet.has(i);
                const active = chapterIdx === i;
                return (
                  <div
                    key={ch.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.875rem 1rem', borderRadius: 8, cursor: 'pointer', transition: 'var(--transition)',
                      background: active ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${active ? 'rgba(139,92,246,0.3)' : 'var(--border)'}`,
                      opacity: done ? 0.7 : 1
                    }}
                    onClick={() => { setChapterIdx(i); setWatchSec(0); setQuizDone(false); setShowQuiz(false); }}
                    onMouseEnter={e => { if(!active) e.currentTarget.style.borderColor = 'rgba(139,92,246,0.3)'; }}
                    onMouseLeave={e => { if(!active) e.currentTarget.style.borderColor = 'var(--border)'; }}
                  >
                    {done
                      ? <CheckCircle size={18} style={{ color: '#10b981', flexShrink: 0 }} />
                      : <Circle     size={18} style={{ color: active ? 'var(--purple-l)' : 'var(--text-s)', flexShrink: 0 }} />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: active ? 'var(--purple-l)' : 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ch.title}</p>
                      <p style={{ color: 'var(--text-xs)', fontSize: '0.75rem' }}>{ch.duration}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {!quizDone && (
              <button
                className="btn btn-outline"
                style={{ width: '100%', marginTop: '1.5rem', padding: '0.85rem', display: 'flex', justifyContent: 'center', borderColor: '#c77dff', color: '#c77dff', fontWeight: 600, fontSize: '1.05rem', background: 'transparent' }}
                onClick={() => { setShowQuiz(true); playerRef.current?.pauseVideo?.(); }}
                disabled={watchSec < 120}
              >
                <Zap size={18} /> Take Chapter Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
