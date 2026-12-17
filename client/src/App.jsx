import React, { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { FocusTimerProvider } from './context/FocusTimerContext';
import { AppShell } from './components/layout/AppShell';
import { ServerWakeBanner } from './components/common/ServerWakeBanner';
import { DashboardSkeleton } from './components/common/Skeletons';
import { RoadmapFormModal } from './components/roadmaps/RoadmapFormModal';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { RoadmapDetailPage } from './pages/RoadmapDetailPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { roadmapsApi } from './api/endpoints';

function ProtectedWorkspace() {
  const { user, loading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] p-6 sm:p-10 max-w-6xl mx-auto">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleCreateRoadmap = async (payload) => {
    const res = await roadmapsApi.create(payload);
    setRefreshTrigger((n) => n + 1);
    addToast(`Created trail "${res.roadmap.title}"`, 'success');
    navigate(`/roadmaps/${res.roadmap._id}`);
  };

  return (
    <AppShell key={user.id} onNewRoadmap={() => setNewModalOpen(true)}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              onOpenNewRoadmap={() => setNewModalOpen(true)}
              refreshTrigger={refreshTrigger}
            />
          }
        />
        <Route
          path="/roadmaps"
          element={
            <RoadmapsPage
              defaultStatus="active"
              mode="roadmaps"
              onOpenNewRoadmap={() => setNewModalOpen(true)}
              refreshTrigger={refreshTrigger}
            />
          }
        />
        <Route
          path="/history"
          element={
            <RoadmapsPage
              defaultStatus="completed"
              mode="history"
              onOpenNewRoadmap={() => setNewModalOpen(true)}
              refreshTrigger={refreshTrigger}
            />
          }
        />
        <Route path="/roadmaps/:id" element={<RoadmapDetailPage />} />
        <Route
          path="/analytics"
          element={<AnalyticsPage refreshTrigger={refreshTrigger} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <RoadmapFormModal
        isOpen={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onSubmit={handleCreateRoadmap}
      />
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <FocusTimerProvider>
              <ServerWakeBanner />
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/*" element={<ProtectedWorkspace />} />
              </Routes>
            </FocusTimerProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
