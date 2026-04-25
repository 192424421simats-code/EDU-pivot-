import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, selectLevel, selectFuzzyScore, selectDropoutRisk } from '../context/AppContext';
import { ChevronRight, Camera, CameraOff, Zap, Brain } from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const { state, stream, isTracking, startTracking, stopTracking } = useApp();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [camError, setCamError] = useState(null);

  const { user, xp, courses, sessions, emotions } = state;
  const level = selectLevel(xp);
  const enrolledCourses = Object.values(courses || {});
  const streak = sessions || 0;
  const lastEmotion = emotions[emotions.length - 1];
  const fuzzy = selectFuzzyScore(state);
  const risk  = selectDropoutRisk(state);

  const EMOTION_COLOR = { Focused:'#6d28d9', Joyful:'#059669', Frustrated:'#dc2626', 'Not Interested':'#d97706', Focus:'#6d28d9', Joy:'#059669', Neutral:'#6b7280', Bored:'#d97706' };
  const emotionColor = lastEmotion ? (EMOTION_COLOR[lastEmotion.emotion] || '#c77dff') : '#c77dff';

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  const handleCameraToggle = async () => {
    setCamError(null);
    if (isTracking) {
      stopTracking();
    } else {
      try {
        await startTracking();
      } catch {
        setCamError('Camera permission denied. Please allow access in browser settings.');
      }
    }
  };

  const riskColor = risk === 'Low' ? '#10b981' : risk === 'Medium' ? '#f59e0b' : risk === 'insufficient' ? '#8b949e' : '#ef4444';

  return (
    <div className="dashboard-container" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '0.25rem' }}>Welcome back 👋</p>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
          {user?.name || 'Explorer'}
        </h1>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ backgroundColor: 'rgba(157,78,221,0.15)', color: '#c77dff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, border: '1px solid rgba(157,78,221,0.3)' }}>
            ⭐ Level {level}
          </span>
          <span style={{ backgroundColor: 'rgba(251,133,0,0.15)', color: '#fb8500', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, border: '1px solid rgba(251,133,0,0.3)' }}>
            🔥 {streak} sessions
          </span>
          {lastEmotion && (
            <span className="pulse" style={{ color: emotionColor, background: `${emotionColor}22`, border: `1px solid ${emotionColor}55`, padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 700 }}>
              🧠 {lastEmotion.emotion}
            </span>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-card stat-card">
          <div className="stat-icon purple"><Zap size={18} /></div>
          <h2>{xp || 0}</h2><p>Total XP</p>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon teal">📖</div>
          <h2>{enrolledCourses.length}</h2><p>Courses</p>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon pink">🏆</div>
          <h2>{state.badges?.length || 0}</h2><p>Rewards</p>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon gold">📊</div>
          <h2 style={{ color: riskColor, fontSize: '1.2rem' }}>{risk === 'insufficient' ? 'N/A' : risk}</h2>
          <p>Dropout Risk</p>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }} className="responsive-grid">
        {/* Active Courses */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Active Courses</h2>
            <button onClick={() => navigate('/courses')} style={{ background: 'none', border: 'none', color: '#c77dff', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '0.9rem', fontWeight: 600 }}>
              Browse More <ChevronRight size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {enrolledCourses.length === 0 ? (
              <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No active courses yet.{' '}
                <span style={{ color: '#c77dff', cursor: 'pointer' }} onClick={() => navigate('/courses')}>Start learning!</span>
              </div>
            ) : (
              enrolledCourses.map(course => (
                <div key={course.id} className="glass-card course-list-card" onClick={() => navigate(`/player?course=${course.id}`)}>
                  <div className="course-progress-ring">
                    <svg viewBox="0 0 36 36">
                      <path className="bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="fill" strokeDasharray={`${course.progress || 0}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="ring-text">
                      <span className="val">{course.progress || 0}</span>
                      <span className="lbl">%</span>
                    </div>
                  </div>
                  <div className="course-details">
                    <h3>{course.title}</h3>
                    <p>Chapter {(course.completedChapters?.length || 0) + 1} • {course.completedChapters?.length || 0} done</p>
                    <span className="reward-pill">+{(course.completedChapters?.length || 0) * 50} XP earned</span>
                  </div>
                  <ChevronRight size={20} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
                </div>
              ))
            )}
          </div>

          {/* Engagement Score */}
          <div className="glass-card" style={{ marginTop: '1.5rem', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Brain size={16} style={{ color: 'var(--neon-teal)' }} /> Engagement Score
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,0.05)', borderRadius: 10, overflow: 'hidden' }}>
                <div className="xp-bar-fill" style={{ height: '100%', width: `${fuzzy}%`, background: 'linear-gradient(90deg, var(--neon-purple), var(--neon-teal))', borderRadius: 10 }} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#c77dff', minWidth: 40, textAlign: 'right' }}>{fuzzy}%</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 8 }}>
              {state.sessions < 3 ? 'Complete 3+ sessions to unlock full analytics.' : `Based on quiz scores, attendance & emotion data.`}
            </p>
          </div>
        </div>

        {/* Emotion Detection */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Emotion Detection</h2>
            <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(0,240,255,0.1)', color: 'var(--neon-teal)' }}>
              <Camera size={18} />
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1rem 1.25rem 1.25rem' }}>
            {/* Video feed */}
            {isTracking ? (
              <div style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#000', aspectRatio: '16/9' }}>
                <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.7)', padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', fontWeight: 700, backdropFilter: 'blur(4px)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} /> LIVE
                </div>
              </div>
            ) : (
              <div style={{ background: '#0a0a0f', border: '2px dashed rgba(157,78,221,0.2)', aspectRatio: '16/9', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <CameraOff size={28} color="var(--text-muted)" style={{ opacity: 0.5 }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>Camera is off</p>
              </div>
            )}

            {camError && <p style={{ color: 'var(--neon-red)', fontSize: '0.78rem', marginTop: 8 }}>{camError}</p>}

            {/* Consent button */}
            <button
              id="dashboard-camera-btn"
              onClick={handleCameraToggle}
              className="btn-primary"
              style={{ width: '100%', marginTop: '1rem', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                background: isTracking ? 'rgba(239,35,60,0.15)' : 'linear-gradient(135deg, var(--neon-purple), var(--neon-purple-light))',
                border: isTracking ? '1px solid rgba(239,35,60,0.4)' : 'none',
                color: isTracking ? '#ef4444' : 'white'
              }}
            >
              {isTracking ? <><CameraOff size={15} /> Stop Camera</> : <><Camera size={15} /> Enable Camera & Track Emotions</>}
            </button>

            {/* Last detected emotion */}
            {lastEmotion && (
              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Last detected</span>
                <span className="pulse" style={{ fontSize: '0.82rem', fontWeight: 700, color: emotionColor }}>
                  {lastEmotion.emotion}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
