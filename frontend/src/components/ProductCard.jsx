// frontend/src/components/ProductCard.jsx
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  return (
    <div className="border p-4 rounded shadow">
      <img
        src={product.image ? `${API_BASE}${product.image}` : "/default-product.png"}
        alt={product.name}
        className="w-full h-40 object-cover rounded mb-2"
      />
      <h3 className="font-bold">{product.name}</h3>
      <p>₹{product.price}</p>
      <button
        onClick={() => addToCart(product)}
        className="bg-blue-600 text-white px-3 py-1 rounded mt-2"
      >
        Add to Cart
      </button>
    </div>
  );
}
