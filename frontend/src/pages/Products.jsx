// frontend/src/pages/Products.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate, useLocation } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [categories, setCategories] = useState([]);

  const { addToCart } = useCart();
  const { token } = useAuth() || {}; // check login
  const navigate = useNavigate();
  const location = useLocation();

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/products`);
        const data = res.data;
        let prodList = [];
        if (Array.isArray(data)) prodList = data;
        else if (Array.isArray(data.products)) prodList = data.products;
        else if (Array.isArray(data.data)) prodList = data.data;

        setProducts(prodList);
        setFiltered(prodList);

        // extract categories
        const uniqueCats = ["All", ...new Set(prodList.map((p) => p.category || "General"))];
        setCategories(uniqueCats);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setProducts([]);
        setFiltered([]);
      }
    };
    fetchProducts();
  }, [API_BASE]);

  useEffect(() => {
    let result = products;

    // filter by category
    if (category !== "All") {
      result = result.filter((p) => (p.category || "General") === category);
    }

    // filter by search
    if (search.trim() !== "") {
      const q = search.trim().toLowerCase();
      result = result.filter((p) => (p.name || "").toLowerCase().includes(q));
    }

    setFiltered(result);
  }, [search, category, products]);

  // when user clicks Add to Cart
  const handleAddToCart = (product) => {
    if (!token) {
      // not logged in -> send to login page
      // pass current location so login can redirect back (optional)
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    // logged in -> proceed
    addToCart(product);
  };

  return (
    <div className="products max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Products</h2>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-6 gap-3">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border px-3 py-2 rounded w-full md:w-1/2"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border px-3 py-2 rounded w-full md:w-1/4"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((p) => (
          <div key={p._id} className="product-card border rounded p-4 bg-white">
            <img
              src={p.image ? `${API_BASE}${p.image}` : "/default-product.png"}
              alt={p.name}
              className="w-full h-40 object-cover mb-2 rounded"
            />
            <h3 className="font-medium">{p.name}</h3>
            <p className="text-sm text-gray-600">Category: {p.category || "General"}</p>
            <p className="mt-2">Price: ₹{p.price}</p>
            <p className="text-sm">Stock: {p.stock ?? 0}</p>

            <button
              onClick={() => handleAddToCart(p)}
              className="mt-3 px-3 py-2 bg-green-600 text-white rounded w-full"
            >
              Add to Cart
            </button>
          </div>
        ))}

        {!filtered.length && (
          <div className="text-sm text-gray-600 col-span-full">No products found.</div>
        )}
      </div>
    </div>
  );
}
