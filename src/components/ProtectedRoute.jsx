// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
        <p className="ml-3 text-gray-400">Loading...</p>
      </div>
    );
  }
  
  // Check if user is authenticated (not guest)
  if (!user || user.isGuest) {
    return <Navigate to="/" replace />;
  }
  
  return children;
}