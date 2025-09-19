// frontend/src/components/AdminNavbar.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminNavbar() {
  const { user, logout } = useAuth() || {};

  return (
    <nav className="w-full bg-gray-900 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/admin" className="text-xl font-bold">Admin Panel</Link>
          <Link to="/admin/products" className="text-sm hover:underline">Products</Link>
          <Link to="/admin/orders" className="text-sm hover:underline">Orders</Link>
          <Link to="/admin/employees" className="text-sm hover:underline">Employees</Link>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm">Hi, {user?.name || "Admin"}</span>
          <button
            onClick={() => { logout(); window.location.href = "/login"; }}
            className="px-3 py-1 rounded bg-red-600 text-white text-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
