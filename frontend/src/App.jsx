// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import AdminPanel from "./pages/AdminPanel";
import AdminProducts from "./pages/AdminProducts";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import AdminOrders from "./pages/AdminOrders";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext.jsx";
import Products from "./pages/Products";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import AdminNavbar from "./components/AdminNavbar.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AdminEmployees from "./pages/AdminEmployees";

/**
 * AppRoutes must be rendered inside Router and inside AuthProvider,
 * so useAuth() works here.
 */
function AppRoutes() {
  const { user } = useAuth() || {};
  const isAdmin = user?.role && String(user.role).toLowerCase() === "admin";

  // useLocation requires being inside Router
  const location = useLocation();

  // only show admin navbar when path is under /admin AND user is admin
  const showAdminNavbar = isAdmin && location.pathname.startsWith("/admin");

  return (
    <>
      {showAdminNavbar ? <AdminNavbar /> : <Navbar />}

      <Routes>
        {/* Public routes */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/products" element={<Products />} />
        <Route path="/" element={<Home />} />

        {/* Protected (login required) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
        </Route>

        {/* Admin-only routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<DashboardLayout><AdminPanel /></DashboardLayout>} />
          <Route path="/admin/products" element={<DashboardLayout><AdminProducts /></DashboardLayout>} />
          <Route path="/admin/orders" element={<DashboardLayout><AdminOrders /></DashboardLayout>} />
          <Route path="/admin/employees" element={<DashboardLayout><AdminEmployees /></DashboardLayout>} />
        </Route>

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppRoutes />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
