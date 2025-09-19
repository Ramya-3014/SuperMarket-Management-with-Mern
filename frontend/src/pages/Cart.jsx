import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx"; // ensure path + extension correct
import { useAuth } from "../context/AuthContext.jsx";

export default function Cart() {
  const navigate = useNavigate();
  const { cartItems = [], removeFromCart, updateQuantity, getSubtotal } = useCart() || {};
  const { token } = useAuth();

  // ensure cartItems is an array
  const items = Array.isArray(cartItems) ? cartItems : [];

  const subtotal = items.reduce((s, it) => s + (it.price || 0) * (it.quantity || 1), 0);
  const gst = +(subtotal * 0.05).toFixed(2);
  const total = +(subtotal + gst).toFixed(2);

  const handleCheckout = () => {
    if (!token) {
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  if (!items.length) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-semibold mb-4">Your Cart</h2>
        <div className="p-6 bg-white rounded shadow">Your cart is empty.</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Your Cart</h2>

      <div className="bg-white shadow rounded p-4 mb-4">
        {items.map((it) => (
          <div key={it._id || it.productId || it.id} className="flex justify-between items-center py-2 border-b">
            <div>
              <div className="font-medium">{it.name}</div>
              <div className="text-sm text-gray-600">₹{it.price} × {it.quantity}</div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="1"
                value={it.quantity || 1}
                onChange={(e) => updateQuantity && updateQuantity(it._id || it.productId || it.id, Number(e.target.value))}
                className="w-20 border rounded px-2 py-1"
              />
              <button onClick={() => removeFromCart && removeFromCart(it._id || it.productId || it.id)} className="px-3 py-1 bg-red-500 text-white rounded">
                Remove
              </button>
            </div>
          </div>
        ))}

        <div className="mt-4 border-t pt-3">
          <div className="flex justify-between"><div>Subtotal</div><div>₹{subtotal.toFixed(2)}</div></div>
          <div className="flex justify-between"><div>GST (5%)</div><div>₹{gst.toFixed(2)}</div></div>
          <div className="flex justify-between font-semibold"><div>Total</div><div>₹{total.toFixed(2)}</div></div>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleCheckout} className="px-4 py-2 bg-green-600 text-white rounded">Proceed to Checkout</button>
      </div>
    </div>
  );
}
