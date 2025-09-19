// frontend/src/pages/AdminPanel.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminPanel() {
  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const { token } = useAuth() || {};

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [productsCount, setProductsCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);

      try {
        // 1) Products count (public)
        try {
          const pRes = await fetch(`${API}/api/products`);
          if (!pRes.ok) {
            console.warn("Products endpoint returned", pRes.status);
            setProductsCount(0);
          } else {
            // try parse JSON safely
            const ct = pRes.headers.get("content-type") || "";
            if (!ct.includes("application/json")) {
              console.warn("Products returned non-JSON:", await pRes.text());
              setProductsCount(0);
            } else {
              const pJson = await pRes.json();
              const products = Array.isArray(pJson) ? pJson : pJson.products || [];
              setProductsCount(products.length);
            }
          }
        } catch (err) {
          console.warn("Products fetch failed:", err);
          setProductsCount(0);
        }

        // 2) Fallback: fetch all orders (requires admin token)
        if (!token) {
          setError("Please login as admin to view dashboard data.");
          setTotalOrders(0);
          setTotalRevenue(0);
        } else {
          try {
            const ordersRes = await fetch(`${API}/api/orders`, {
              headers: { Authorization: `Bearer ${token}` }
            });

            if (!ordersRes.ok) {
              console.warn("Orders endpoint returned", ordersRes.status);
              if (ordersRes.status === 401 || ordersRes.status === 403) {
                setError("Admin authentication required to view orders/reports.");
              } else {
                setError("Failed to load orders. Check backend.");
              }
              setTotalOrders(0);
              setTotalRevenue(0);
            } else {
              const ct2 = ordersRes.headers.get("content-type") || "";
              if (!ct2.includes("application/json")) {
                console.error("Orders returned non-JSON:", await ordersRes.text());
                setTotalOrders(0);
                setTotalRevenue(0);
                setError("Invalid response from server for orders.");
              } else {
                const ordersJson = await ordersRes.json();
                const orders = Array.isArray(ordersJson) ? ordersJson : ordersJson.orders || [];
                const count = orders.length;
                const revenue = orders.reduce(
                  (sum, ord) => sum + Number(ord.totalAmount ?? ord.total ?? 0),
                  0
                );
                setTotalOrders(count);
                setTotalRevenue(revenue);
              }
            }
          } catch (err) {
            console.error("Orders fetch failed:", err);
            setError("Failed to load orders. Check backend.");
            setTotalOrders(0);
            setTotalRevenue(0);
          }
        }
      } catch (err) {
        console.error("fetchStats error:", err);
        setError("Failed to fetch admin stats.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [API, token]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      {loading ? (
        <div className="p-6 bg-white rounded shadow">Loading stats...</div>
      ) : (
        <>
          {error && (
            <div className="p-3 mb-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <StatCard title="Total Orders" value={totalOrders} />
            <StatCard
              title="Total Revenue"
              value={`₹${Number(totalRevenue || 0).toFixed(2)}`}
            />
            <StatCard title="Products" value={productsCount} />
          </div>

          <div className="p-4 bg-white rounded shadow">
            <h2 className="text-lg font-medium mb-3">Recent orders</h2>
            <RecentOrders token={token} api={API} />
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="p-4 bg-white rounded shadow">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

/* ---- Recent Orders ---- */
function RecentOrders({ token, api }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${api}/api/orders`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });

        if (!res.ok) {
          console.warn("Recent orders fetch returned", res.status);
          setOrders([]);
          return;
        }

        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) {
          console.warn("Recent orders returned non-json:", await res.text());
          setOrders([]);
          return;
        }

        const j = await res.json();
        const arr = Array.isArray(j) ? j : j.orders || [];
        setOrders(arr.slice(0, 5));
      } catch (err) {
        console.warn("Recent orders load failed", err);
        setOrders([]);
      }
    };
    load();
  }, [api, token]);

  if (!orders.length)
    return <div className="text-sm text-gray-600">No recent orders.</div>;

  return (
    <div className="space-y-2">
      {orders.map((o) => (
        <div
          key={o._id || o.id}
          className="flex justify-between items-center border-b py-2"
        >
          <div>
            <div className="font-medium">
              Order #{o._id?.slice?.(0, 8) || o.id || "—"}
            </div>
            <div className="text-sm text-gray-600">
              {new Date(o.createdAt || o.created_at || Date.now()).toLocaleString()}
            </div>
          </div>
          <div className="text-sm font-medium">
            ₹{Number(o.totalAmount ?? o.total ?? 0).toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
}
