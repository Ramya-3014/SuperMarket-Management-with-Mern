// frontend/src/components/AdminRoute.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminRoute() {
  const { user } = useAuth() || {};
  // if not logged in -> redirect to admin login
  if (!user?.role) return <Navigate to="/admin/login" replace />;

  // allow only admin role
  if ((String(user.role).toLowerCase() !== "admin")) {
    return <Navigate to="/" replace />;
  }

  // user is admin -> render admin children (Outlet)
  return <Outlet />;
}
