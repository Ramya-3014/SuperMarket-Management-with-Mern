// frontend/src/pages/MyOrders.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function MyOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:5000/api/orders/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) {
          console.error(data);
          setOrders([]);
        } else {
          setOrders(data.orders || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchOrders();
    else setLoading(false);
  }, [token]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!orders.length) return <div className="p-6">No orders yet.</div>;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <h2 className="text-3xl font-bold mb-4 text-center">My Orders</h2>
      {orders.map((o) => (
        <div
          key={o._id}
          className="bg-white border rounded-lg shadow p-6 space-y-4"
        >
          {/* Header */}
          <div className="flex justify-between border-b pb-3">
            <div>
              <h3 className="text-lg font-semibold">Order Receipt</h3>
              <p className="text-sm text-gray-500">
                Order ID: <span className="font-mono">{o._id}</span>
              </p>
              <p className="text-sm text-gray-500">
                Date: {new Date(o.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-green-700">
                ₹{o.totalAmount.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600">Status: {o.status}</p>
              <p className="text-sm text-gray-600">
                Payment: {o.paymentMethod?.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Items */}
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2 border">Item</th>
                <th className="p-2 border">Qty</th>
                <th className="p-2 border">Price</th>
                <th className="p-2 border">Total</th>
              </tr>
            </thead>
            <tbody>
              {o.items.map((it, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="p-2 border">{it.name}</td>
                  <td className="p-2 border">{it.quantity}</td>
                  <td className="p-2 border">₹{it.price.toFixed(2)}</td>
                  <td className="p-2 border">
                    ₹{(it.price * it.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end pt-3 border-t">
            <div className="w-64 space-y-1 text-right">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>₹{o.subtotal?.toFixed(2) || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">GST</span>
                <span>₹{o.gst?.toFixed(2) || 0}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg border-t pt-2">
                <span>Total</span>
                <span>₹{o.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-xs text-gray-500 text-center pt-3 border-t">
            Thank you for shopping with Supermarket 🛒
          </p>
        </div>
      ))}
    </div>
  );
}
