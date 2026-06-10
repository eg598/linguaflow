import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import { Layout } from '../components/layout/Layout';
import { PageLoader } from '../components/ui/Spinner';

import { LandingPage } from '../features/landing/LandingPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { PlacementTestPage } from '../features/placement-test/PlacementTestPage';
import { LessonsPage } from '../features/lessons/LessonsPage';
import { LessonDetailPage } from '../features/lessons/LessonDetailPage';
import { LessonPlayerPage } from '../features/lessons/LessonPlayerPage';
import { ExercisePlayer } from '../features/exercises/ExercisePlayer';
import { ProgressPage } from '../features/progress/ProgressPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { AdminPage } from '../features/admin/AdminPage';

export function AppRouter() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />

      {/* Protected */}
      <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>} />
      <Route path="/placement-test" element={<ProtectedRoute><Layout><PlacementTestPage /></Layout></ProtectedRoute>} />
      <Route path="/lessons" element={<ProtectedRoute><Layout><LessonsPage /></Layout></ProtectedRoute>} />
      <Route path="/lessons/:id" element={<ProtectedRoute><Layout><LessonDetailPage /></Layout></ProtectedRoute>} />
      <Route path="/lessons/:id/play" element={<ProtectedRoute><Layout><LessonPlayerPage /></Layout></ProtectedRoute>} />
      <Route path="/exercise/:id" element={<ProtectedRoute><Layout><ExercisePlayer /></Layout></ProtectedRoute>} />
      <Route path="/progress" element={<ProtectedRoute><Layout><ProgressPage /></Layout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><Layout><AdminPage /></Layout></ProtectedRoute>} />
      <Route path="/admin/*" element={<ProtectedRoute adminOnly><Layout><AdminPage /></Layout></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />} />
    </Routes>
  );
}
