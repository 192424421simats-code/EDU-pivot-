import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Login from './pages/Login';
import Interests from './pages/Interests';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Player from './pages/Player';
import Rewards from './pages/Rewards';
import Career from './pages/Career';
import Games from './pages/Games';
import Profile from './pages/Profile';
import Layout from './components/Layout';

function ProtectedRoute({ children }) {
  const { state } = useApp();
  if (!state.user) return <Navigate to="/login" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <>
      <div className="glow-orb-1" />
      <div className="glow-orb-2" />
      <Routes>
        <Route path="/"          element={<Navigate to="/dashboard" replace />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/interests" element={<ProtectedRoute><Interests /></ProtectedRoute>} />
        <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/courses"   element={<AppLayout><Courses /></AppLayout>} />
        <Route path="/player"    element={<AppLayout><Player /></AppLayout>} />
        <Route path="/rewards"   element={<AppLayout><Rewards /></AppLayout>} />
        <Route path="/career"    element={<AppLayout><Career /></AppLayout>} />
        <Route path="/games"     element={<AppLayout><Games /></AppLayout>} />
        <Route path="/profile"   element={<AppLayout><Profile /></AppLayout>} />
        <Route path="*"          element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
