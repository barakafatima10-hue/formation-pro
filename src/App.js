import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import Utilisateurs from './pages/Utilisateurs';
import Formations  from './pages/Formations';
import Formateurs  from './pages/Formateurs';
import Stagiaires  from './pages/Stagiaires';
import Notifications from './pages/Notifications';
import Rapports    from './pages/Rapports';
import Parametres  from './pages/Parametres';

// Layout
import Sidebar from './components/Sidebar';
import Topbar  from './components/Topbar';

// ─── PROTECTED LAYOUT ────────────────────────────────────────────────────────
function ProtectedLayout({ children, title }) {
  const { isAuth, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /><span>Chargement…</span></div>;
  if (!isAuth) return <Navigate to="/login" replace />;
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <Topbar title={title} />
        <div className="page-content fade-in">{children}</div>
      </div>
    </div>
  );
}

// ─── APP ROUTES ──────────────────────────────────────────────────────────────
function AppRoutes() {
  const { isAuth } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuth ? <Navigate to="/" replace /> : <Login />} />

      <Route path="/" element={
        <ProtectedLayout title="Tableau de bord">
          <Dashboard />
        </ProtectedLayout>
      } />

      <Route path="/utilisateurs" element={
        <ProtectedLayout title="Gestion des utilisateurs">
          <Utilisateurs />
        </ProtectedLayout>
      } />

      <Route path="/formations" element={
        <ProtectedLayout title="Formations">
          <Formations />
        </ProtectedLayout>
      } />

      <Route path="/formateurs" element={
        <ProtectedLayout title="Formateurs">
          <Formateurs />
        </ProtectedLayout>
      } />

      <Route path="/stagiaires" element={
        <ProtectedLayout title="Stagiaires">
          <Stagiaires />
        </ProtectedLayout>
      } />

      <Route path="/notifications" element={
        <ProtectedLayout title="Notifications & Rappels">
          <Notifications />
        </ProtectedLayout>
      } />

      <Route path="/rapports" element={
        <ProtectedLayout title="Rapports">
          <Rapports />
        </ProtectedLayout>
      } />

      <Route path="/parametres" element={
        <ProtectedLayout title="Paramètres">
          <Parametres />
        </ProtectedLayout>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}