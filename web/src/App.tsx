import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import JournalPage from './pages/JournalPage';
import LessonsPage from './pages/LessonsPage';
import CourseDetailPage from './pages/CourseDetailPage';
import LessonDetailPage from './pages/LessonDetailPage';
import ProfilePage from './pages/ProfilePage';
import PrayerSessionPage from './pages/PrayerSessionPage';
import LoginPage from './pages/LoginPage';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading" style={{ marginTop: '4rem' }}>Loading...</div>;
  if (!user) return <LoginPage />;

  return (
    <div className="app-shell">
      <nav className="app-nav">
        <span className="logo">Sacred Space</span>
        <div className="links">
          <NavLink to="/" end>Today</NavLink>
          <NavLink to="/journal">Journal</NavLink>
          <NavLink to="/lessons">Lessons</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </div>
      </nav>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/lessons/:courseId" element={<CourseDetailPage />} />
          <Route path="/lessons/:courseId/lesson/:lessonId" element={<LessonDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/prayer/:id" element={<PrayerSessionPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
