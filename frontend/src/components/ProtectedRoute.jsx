import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink text-mute font-mono text-sm">
        checking session…
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink">
        <div className="text-center">
          <p className="font-mono text-alert text-sm mb-2">403 — RESTRICTED</p>
          <p className="text-mute">Your role ({user.role}) can't open this panel.</p>
        </div>
      </div>
    );
  }

  return children;
}
