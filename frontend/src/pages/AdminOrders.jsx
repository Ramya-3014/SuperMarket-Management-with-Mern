// frontend/src/pages/AdminOrders.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminOrders() {
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (token) fetchOrders(); }, [token]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/orders`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setOrders(data.orders || data || []);
    } catch (err) {
      console.error("fetchOrders err:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) return alert(data.message || "Update failed");
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert("Status update failed");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Manage Orders</h2>

      {loading ? <div>Loading orders...</div> : (
        <div className="space-y-4">
          {orders.map(o => (
            <div key={o._id} className="p-4 bg-white rounded shadow">
              <div className="flex justify-between">
                <div>
                  <div className="font-medium">Order: {o._id}</div>
                  <div className="text-sm text-gray-600">By: {o.userId?.name || o.userName || "—"} • {new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">₹{o.totalAmount?.toFixed(2)}</div>
                  <div className="text-sm">Status: <strong>{o.status}</strong></div>
                </div>
              </div>

              <div className="mt-3">
                <ul className="list-disc pl-5">
                  {(o.items || []).map(it => (
                    <li key={it.productId || it._id}>
                      {it.name} — {it.quantity} × ₹{it.price}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <select defaultValue={o.status} onChange={(e) => updateStatus(o._id, e.target.value)} className="border p-1">
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                </select>
                <button onClick={fetchOrders} className="px-3 py-1 bg-gray-200 rounded">Refresh</button>
              </div>
            </div>
          ))}
          {!orders.length && <div className="text-sm text-gray-600">No orders yet.</div>}
        </div>
      )}
    </div>
  );
}
