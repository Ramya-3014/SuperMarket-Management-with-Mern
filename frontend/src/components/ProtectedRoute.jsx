import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Usage: Wrap routes in <Route element={<ProtectedRoute />}>...children routes...</Route>
 * or use in App.jsx: <Route path="/checkout" element={<ProtectedRoute><Checkout/></ProtectedRoute>} />
 *
 * This component checks if user (token) exists in AuthContext. If not -> redirect to /login.
 */
export default function ProtectedRoute({ children, redirectTo = "/login" }) {
  const { token } = useAuth();

  if (!token) {
    // not logged in -> redirect
    return <Navigate to={redirectTo} replace />;
  }

  // If children provided, render it; else render nested routes (Outlet)
  return children ? children : <Outlet />;
}
