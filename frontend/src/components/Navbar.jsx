import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="w-full bg-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-2xl font-bold text-green-600">Supermarket</Link>
          <Link to="/products" className="text-sm hover:underline">Products</Link>
          <Link to="/cart" className="text-sm hover:underline">Cart</Link>
          <Link to="/my-orders" className="text-sm hover:underline">My Orders</Link>
        </div>

        <div className="flex items-center space-x-4">
          {user?.name ? (
            <>
              <span className="text-sm">Hi, {user.name}</span>
              <button onClick={handleLogout} className="px-3 py-1 rounded bg-red-500 text-white text-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-1 rounded bg-blue-600 text-white text-sm">Login</Link>
              <Link to="/signup" className="px-3 py-1 rounded border border-blue-600 text-sm">Signup</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
