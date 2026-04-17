import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import ReviewPage from "./pages/ReviewPage";
import LoginPage from "./pages/LoginPage";

function AuthCallback() {
  const { search } = useLocation();
  useEffect(() => {
    const token = new URLSearchParams(search).get("token");
    if (token) {
      localStorage.setItem("token", token);
      window.location.href = "/";
    }
  }, [search]);
  return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-400">Logging in…</div>;
}

function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-950 text-white">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/review" element={<ProtectedRoute><Layout><ReviewPage /></Layout></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}