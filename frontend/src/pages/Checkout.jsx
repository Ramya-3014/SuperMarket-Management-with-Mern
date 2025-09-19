// frontend/src/pages/Checkout.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

function formatCardNumber(v) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v) {
  const clean = v.replace(/\D/g, "").slice(0, 4);
  if (clean.length <= 2) return clean;
  return clean.slice(0, 2) + "/" + clean.slice(2);
}

export default function Checkout() {
  const { token, user } = useAuth();
  const { cartItems, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);

  // card state
  const [card, setCard] = useState({
    name: user?.name || "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const navigate = useNavigate();

  if (!cartItems || !cartItems.length) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-xl font-semibold">Your cart is empty</h2>
      </div>
    );
  }

  // subtotal + gst
  const subtotal = cartItems.reduce(
    (s, it) => s + (it.price || 0) * (it.quantity || 1),
    0
  );
  const gst = +(subtotal * 0.05).toFixed(2);
  const total = +(subtotal + gst).toFixed(2);

  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // ---- COMMON ORDER CREATION ----
  const createOrder = async (paymentMethod) => {
    setLoading(true);
    try {
      const payload = {
        items: cartItems.map((ci) => ({
          productId: ci._id || ci.productId || ci.id,
          name: ci.name,
          price: ci.price,
          quantity: ci.quantity || 1,
        })),
        paymentMethod,
        email: user?.email,
        totalAmount: total,
      };

      const res = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Order failed");
        setLoading(false);
        return;
      }

      clearCart();
      navigate("/my-orders");
    } catch (err) {
      console.error(err);
      alert("Something went wrong during checkout");
      setLoading(false);
    }
  };

  // ---- HANDLERS ----
  const handlePayNow = () => setShowCardModal(true);

  const handleCardChange = (field, value) => {
    if (field === "number") value = formatCardNumber(value);
    if (field === "expiry") value = formatExpiry(value);
    if (field === "cvv") value = value.replace(/\D/g, "").slice(0, 4);
    setCard({ ...card, [field]: value });
  };

  const handleCardSubmit = (e) => {
    e.preventDefault();

    const rawNumber = (card.number || "").replace(/\s/g, "");
    const rawExpiry = card.expiry || "";
    const cvv = card.cvv || "";
    const name = (card.name || "").trim();

    // basic validation only (no luhn check now 🚀)
    if (!name) return alert("Please enter cardholder name");
    if (rawNumber.length < 12) return alert("Card number too short");
    if (!/^\d{2}\/\d{2}$/.test(rawExpiry)) return alert("Expiry must be MM/YY");
    const [mm] = rawExpiry.split("/").map((s) => Number(s));
    if (!(mm >= 1 && mm <= 12)) return alert("Expiry month invalid");
    if (cvv.length < 3) return alert("CVV too short");

    setShowCardModal(false);
    createOrder("credit-card");
  };

  const handleCOD = () => createOrder("cod");

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Checkout</h2>

      <div className="bg-white shadow rounded p-4 mb-4">
        <h3 className="text-lg font-medium">Order Summary</h3>
        <div className="space-y-2 mt-3">
          {cartItems.map((it) => (
            <div
              key={it._id || it.productId || it.id}
              className="flex justify-between"
            >
              <div>
                {it.name} × {it.quantity || 1}
              </div>
              <div>₹{(it.price * (it.quantity || 1)).toFixed(2)}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t pt-3">
          <div className="flex justify-between">
            <div>Subtotal</div>
            <div>₹{subtotal.toFixed(2)}</div>
          </div>
          <div className="flex justify-between">
            <div>GST (5%)</div>
            <div>₹{gst.toFixed(2)}</div>
          </div>
          <div className="flex justify-between font-semibold">
            <div>Total</div>
            <div>₹{total.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handlePayNow}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>
        <button
          onClick={handleCOD}
          disabled={loading}
          className="px-4 py-2 bg-yellow-500 text-black rounded"
        >
          {loading ? "Processing..." : "Cash on Delivery (COD)"}
        </button>
      </div>

      {/* ---- CARD MODAL ---- */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded shadow w-full max-w-3xl">
            <div className="flex gap-6">
              {/* Card preview */}
              <div className="w-1/2">
                <div
                  className="rounded-lg p-4 text-white"
                  style={{
                    background: "linear-gradient(90deg,#0f172a,#111827)",
                  }}
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="text-sm">Supermarket</div>
                    <img src="/visa-logo.png" alt="visa" className="w-16" />
                  </div>

                  <div className="mt-4 mb-6">
                    <div className="text-xl tracking-widest">
                      {card.number || "•••• •••• •••• ••••"}
                    </div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <div>
                      <div className="text-xs text-gray-300">Cardholder</div>
                      <div className="font-medium">
                        {card.name || "CARDHOLDER NAME"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-300">Expiry</div>
                      <div className="font-medium">
                        {card.expiry || "MM/YY"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="w-1/2">
                <h3 className="text-lg font-semibold mb-2">Credit / Debit Card</h3>
                <form onSubmit={handleCardSubmit} className="space-y-3">
                  <div>
                    <label className="block text-sm">Cardholder Name</label>
                    <input
                      type="text"
                      value={card.name}
                      onChange={(e) => handleCardChange("name", e.target.value)}
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm">Card Number</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={card.number}
                      onChange={(e) =>
                        handleCardChange("number", e.target.value)
                      }
                      placeholder="1234 5678 9012 3456"
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-sm">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        value={card.expiry}
                        onChange={(e) =>
                          handleCardChange("expiry", e.target.value)
                        }
                        placeholder="MM/YY"
                        className="w-full border rounded px-3 py-2"
                        required
                      />
                    </div>

                    <div style={{ width: 120 }}>
                      <label className="block text-sm">CVV</label>
                      <input
                        type="password"
                        value={card.cvv}
                        onChange={(e) => handleCardChange("cvv", e.target.value)}
                        placeholder="123"
                        className="w-full border rounded px-3 py-2"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => setShowCardModal(false)}
                      className="px-4 py-2 bg-gray-300 rounded"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 bg-blue-600 text-white rounded"
                    >
                      {loading ? "Processing..." : `Pay ₹${total.toFixed(2)}`}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
