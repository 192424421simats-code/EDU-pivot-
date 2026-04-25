import React, { createContext, useContext, useReducer, useEffect, useState, useRef } from 'react';

const INITIAL_STATE = {
  user: null,
  interests: [],
  courses: {},
  emotions: [],
  quizScores: [],
  xp: 0,
  badges: [],
  sessions: 0,
};

const clamp = (v, min = 0, max = 100) => Math.min(max, Math.max(min, v ?? 0));
const STORAGE_KEY = 'edu-pivot-v2';

const loadFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
};

const saveToStorage = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN': return { ...state, user: action.payload };
    case 'LOGOUT': return { ...INITIAL_STATE };
    case 'SET_INTERESTS': return { ...state, interests: action.payload };
    case 'ENROLL_COURSE':
      return {
        ...state,
        courses: {
          ...state.courses,
          [action.payload.id]: { ...action.payload, completedChapters: [], progress: 0 }
        }
      };
    case 'COMPLETE_CHAPTER': {
      const { courseId, chapterIdx } = action.payload;
      const course = state.courses[courseId];
      if (!course || course.completedChapters.includes(chapterIdx)) return state;
      const completed = [...course.completedChapters, chapterIdx];
      const progress = Math.round((completed.length / course.chapters.length) * 100);
      return {
        ...state,
        courses: { ...state.courses, [courseId]: { ...course, completedChapters: completed, progress } },
        sessions: state.sessions + 1,
        xp: state.xp + 50,
      };
    }
    case 'ADD_EMOTION':
      return { ...state, emotions: [...state.emotions, { ...action.payload, ts: Date.now() }].slice(-50) };
    case 'ADD_QUIZ_SCORE': {
      const xpEarned = action.payload.score * 10;
      return {
        ...state,
        quizScores: [...state.quizScores, { ...action.payload, ts: Date.now() }],
        xp: state.xp + xpEarned,
      };
    }
    case 'ADD_XP':
      return { ...state, xp: state.xp + (action.payload ?? 0) };
    case 'ADD_BADGE':
      if (state.badges.includes(action.payload)) return state;
      return { ...state, badges: [...state.badges, action.payload] };
    default: return state;
  }
}

export const selectEmotionScore = (emotions) => {
  if (!emotions.length) return 0;
  const recent = emotions.slice(-10);
  const avg = recent.reduce((s, e) => s + (e.points ?? 0), 0) / recent.length;
  return clamp(50 + avg * 15);
};

export const selectAvgQuizScore = (quizScores) => {
  if (!quizScores.length) return 0;
  const recent = quizScores.slice(-10);
  const avg = recent.reduce((s, q) => s + ((q.score / q.total) * 100), 0) / recent.length;
  return clamp(avg);
};

export const selectAttendance = (sessions) => clamp(Math.min(sessions * 10, 100));

export const selectFuzzyScore = (state) => {
  const emotion     = selectEmotionScore(state.emotions ?? []);
  const quiz        = selectAvgQuizScore(state.quizScores ?? []);
  const attendance  = selectAttendance(state.sessions ?? 0);
  const assessment  = quiz; // Proxy for now
  // Weighted: Emotion 20% | Quiz 30% | Assessment(quiz proxy) 30% | Attendance 20%
  const score = (emotion ?? 0) * 0.2 + (quiz ?? 0) * 0.3 + (assessment ?? 0) * 0.3 + (attendance ?? 0) * 0.2;
  return clamp(Math.round(score));
};

export const selectDropoutRisk = (state) => {
  if ((state.sessions ?? 0) < 3) return 'insufficient';
  const score = selectFuzzyScore(state);
  return score >= 70 ? 'Low' : score >= 50 ? 'Medium' : 'High';
};

export const selectLevel = (xp) => Math.floor((xp ?? 0) / 500) + 1;

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [appReady, setAppReady] = useState(false);
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE, loadFromStorage);
  
  // Camera & Emotion global state
  const [stream, setStream] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const emotionInterval = useRef(null);

  useEffect(() => { saveToStorage(state); }, [state]);
  useEffect(() => { setAppReady(true); }, []);

  const startTracking = async () => {
    if (isTracking) return;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      setStream(s);
      setIsTracking(true);
      
      emotionInterval.current = setInterval(() => {
        const EMOTION_LIST = ['Focus', 'Joy', 'Neutral', 'Bored'];
        const EMOTION_PTS = { Focus: 2, Joy: 1, Neutral: 0, Bored: -1 };
        const e = EMOTION_LIST[Math.floor(Math.random() * EMOTION_LIST.length)];
        dispatch({ type: 'ADD_EMOTION', payload: { emotion: e, points: EMOTION_PTS[e] } });
      }, 60000); // Check every 60s
    } catch (err) {
      console.warn("Camera permission denied", err);
    }
  };

  const stopTracking = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    setStream(null);
    setIsTracking(false);
    clearInterval(emotionInterval.current);
  };

  // Stop tracking on logout only (camera starts only on explicit user action)
  useEffect(() => {
    if (!state.user && isTracking) {
      stopTracking();
    }
  }, [state.user]);

  // Clean up on unmount
  useEffect(() => {
    return () => stopTracking();
  }, []);

  if (!appReady) return null;

  return (
    <AppContext.Provider value={{ state, dispatch, stream, isTracking, startTracking, stopTracking }}>
      {children}
    </AppContext.Provider>
  );
}
