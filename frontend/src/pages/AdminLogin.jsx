// frontend/src/pages/AdminLogin.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Login failed");
        setLoading(false);
        return;
      }
      // ensure user.role === "admin"
      const token = data.token;
      const name = data.user?.name || "";
      const role = data.user?.role || "user";

      if (role !== "admin") {
        alert("This account is not an admin");
        setLoading(false);
        return;
      }

      // store via AuthContext which syncs localStorage
      login({ token, name, role });

      navigate("/admin");
    } catch (err) {
      console.error(err);
      alert("Error during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-white rounded shadow">
        <h2 className="text-2xl mb-4">Admin Login</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm">Email</label>
            <input name="email" value={form.email} onChange={handleChange} required className="w-full border px-2 py-1" />
          </div>
          <div>
            <label className="block text-sm">Password</label>
            <input name="password" value={form.password} onChange={handleChange} type="password" required className="w-full border px-2 py-1" />
          </div>
          <button className="w-full py-2 bg-blue-600 text-white rounded" disabled={loading}>{loading ? "Logging..." : "Login as Admin"}</button>
        </form>
      </div>
    </div>
  );
}
