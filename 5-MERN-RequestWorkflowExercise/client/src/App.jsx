import { Navigate, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleRoute from "./components/RoleRoute";

import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RequestsPage from "./pages/RequestsPage";
import RequestNewPage from "./pages/RequestNewPage";
import RequestDetailPage from "./pages/RequestDetailPage";
import NotAllowedPage from "./pages/NotAllowedPage";
import NotFoundPage from "./pages/NotFoundPage";

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/register" element={
        <PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>
      } />
      <Route path="/login" element={
        <PublicOnlyRoute><LoginPage /></PublicOnlyRoute>
      } />

      <Route path="/dashboard" element={
        <ProtectedRoute><DashboardPage /></ProtectedRoute>
      } />
      <Route path="/requests" element={
        <ProtectedRoute><RequestsPage /></ProtectedRoute>
      } />
      <Route path="/requests/new" element={
        <ProtectedRoute>
          <RoleRoute role="USER"><RequestNewPage /></RoleRoute>
        </ProtectedRoute>
      } />
      <Route path="/requests/:id" element={
        <ProtectedRoute><RequestDetailPage /></ProtectedRoute>
      } />

      <Route path="/not-allowed" element={<NotAllowedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}