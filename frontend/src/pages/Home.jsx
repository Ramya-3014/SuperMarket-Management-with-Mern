// frontend/src/pages/Home.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import homeImage from "/homeimage.jpg"; // ensure public/homeimage.jpg exists

export default function Home() {
  const [topSelling, setTopSelling] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const { addToCart } = useCart();
  const { token } = useAuth() || {};
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchLists = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API}/api/products`);
        if (!res.ok) throw new Error(`Products API returned ${res.status}`);
        const data = await res.json();
        const products = Array.isArray(data) ? data : data.products || [];

        // Top Selling by soldCount
        const sortedBySold = [...products].sort(
          (a, b) => (b.soldCount || 0) - (a.soldCount || 0)
        );
        setTopSelling(sortedBySold.slice(0, 8));

        // Top Rated (>=4.5) sorted by rating
        const sortedByRating = [...products]
          .filter((p) => (p.rating || 0) >= 4.5)
          .sort((a, b) => (b.rating || 0) - (a.rating || 0));
        setTopRated(sortedByRating.slice(0, 8));
      } catch (err) {
        console.error("Home fetch error:", err);
        setError(err.message || "Failed to load products");
        setTopSelling([]);
        setTopRated([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLists();
  }, [API]);

  const handleAdd = (product) => {
    if (!token) {
      // not logged in -> go to login and keep current path so we can redirect back
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    // add to cart (CartContext should implement addToCart)
    addToCart({ ...product, quantity: 1 });
  };

  return (
    <div className="min-h-screen">
      {/* --- HERO --- */}
      <section className="relative">
        {/* background image */}
        <div
          aria-hidden
          className="absolute inset-0 bg-center bg-cover"
          style={{
            backgroundImage: `url(${homeImage || "/homeimage.jpg"})`,
          }}
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 flex items-center justify-center min-h-[60vh]">
          <div className="max-w-6xl mx-auto px-6 py-24 text-center text-white">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
              Fresh groceries delivered to your door
            </h1>
            <p className="mb-8 text-lg md:text-2xl">
              Top quality fruits, vegetables, beverages and everyday essentials.
            </p>
            <Link
              to="/products"
              className="px-6 py-3 bg-green-500 rounded text-white font-semibold"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* --- MAIN CONTENT --- */}
      <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        {/* TOP SELLING */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Top Selling</h2>
          {loading ? (
            <div className="text-center py-8">Loading featured products...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">Error: {error}</div>
          ) : topSelling.length ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {topSelling.map((p) => (
                <ProductCardInline key={p._id} product={p} onAdd={() => handleAdd(p)} apiBase={API} />
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-600">No top selling products yet.</div>
          )}
        </section>

        {/* TOP RATED */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Top Rated</h2>
          {loading ? null : error ? null : topRated.length ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {topRated.map((p) => (
                <ProductCardInline key={p._id} product={p} onAdd={() => handleAdd(p)} apiBase={API} />
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-600">No top rated products yet.</div>
          )}
        </section>

        {/* ABOUT */}
        <section className="grid md:grid-cols-2 gap-8 items-center bg-white p-8 rounded shadow">
          <div>
            <h2 className="text-3xl font-bold mb-4">About SuperMart</h2>
            <p className="text-gray-700 mb-4">
              Welcome to SuperMart — your one-stop destination for fresh produce, quality groceries, and unbeatable prices. Serving our community since 2025, we focus on freshness, affordability and friendly service.
            </p>
            <p className="text-gray-600">We source from local farms, maintain strict quality checks and deliver to your doorstep with care. Explore our range today!</p>
          </div>
          <div>
            <img
              src="/super.jpeg"
              alt="About SuperMart"
              className="w-full rounded shadow object-cover h-64"
              onError={(e) => { e.target.src = "/default-product.png"; }}
            />
          </div>
        </section>

        {/* GALLERY */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">Gallery</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <img src="/download.jpeg" alt="gallery1" className="w-full h-48 object-cover rounded-lg shadow" onError={(e)=>{e.target.src="/default-product.png"}} />
            <img src="/counter.jpeg" alt="gallery2" className="w-full h-48 object-cover rounded-lg shadow" onError={(e)=>{e.target.src="/default-product.png"}} />
            <img src="/store.jpeg" alt="gallery3" className="w-full h-48 object-cover rounded-lg shadow" onError={(e)=>{e.target.src="/default-product.png"}} />
          </div>
        </section>

        {/* TEAM */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">Meet Our Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TeamCard name="John Doe" title="Founder & CEO" img="/p3.jpeg" />
            <TeamCard name="Jane Smith" title="Operations Manager" img="/p1.jpg" />
            <TeamCard name="Raj Kumar" title="Head of Procurement" img="/p2.jpeg" />
          </div>
        </section>

        {/* SERVICES */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">Our Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ServiceCard img="/service.jpeg" title="Fresh Produce" desc="We source fruits and vegetables daily from local farms." />
            <ServiceCard img="/low.jpeg" title="Affordable Prices" desc="Competitive pricing without compromising on quality." />
            <ServiceCard img="/counter.jpeg" title="Friendly Service" desc="Our staff is always ready to assist you with a smile." />
          </div>
        </section>

        {/* CONTACT */}
        <section className="bg-green-600 rounded-lg text-white p-8">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-semibold mb-2">Contact Us</h3>
            <p>
              Have questions or feedback? Reach out to us at{" "}
              <a href="mailto:support@supermart.com" className="underline font-semibold">
                support@supermart.com
              </a>{" "}
              or call us at 123-456-7890.
            </p>
          </div>
        </section>
      </main>

      <footer className="mt-12 bg-white border-t">
        <div className="max-w-6xl mx-auto px-6 py-6 text-center text-gray-700">
          © {new Date().getFullYear()} SuperMart. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

/* --------- Small UI helpers --------- */

function ProductCardInline({ product, onAdd, apiBase }) {
  const imageSrc = product.image ? `${apiBase}${product.image}` : product.image || "/default-product.png";
  return (
    <div className="border rounded overflow-hidden bg-white shadow hover:shadow-md transition">
      <div className="relative">
        <img
          src={imageSrc}
          alt={product.name}
          className="w-full h-40 object-cover"
          onError={(e) => { e.target.src = "/default-product.png"; }}
        />
        <div className="absolute top-2 right-2 bg-white/90 rounded px-2 py-1 text-xs">{product.rating ? `${product.rating}★` : "—"}</div>
      </div>

      <div className="p-3">
        <div className="font-semibold">{product.name}</div>
        <div className="text-sm text-gray-600">{product.category || "General"}</div>
        <div className="mt-2 flex items-center justify-between">
          <div className="font-medium">₹{product.price}</div>
          <div className="text-sm text-gray-500">Stock: {product.stock ?? 0}</div>
        </div>

        <div className="mt-3">
          <button
            onClick={onAdd}
            className="w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? "Out of stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TeamCard({ name, title, img }) {
  return (
    <div className="bg-white rounded shadow p-6 text-center">
      <img src={img} alt={name} className="mx-auto w-28 h-28 rounded-full object-cover mb-4" onError={(e)=>{e.target.src="/default-product.png"}} />
      <h3 className="font-semibold">{name}</h3>
      <p className="text-sm text-gray-500">{title}</p>
    </div>
  );
}

function ServiceCard({ img, title, desc }) {
  return (
    <div className="bg-white p-6 rounded shadow text-center">
      <img src={img} alt={title} className="mx-auto w-24 h-24 object-cover rounded-full mb-4" onError={(e)=>{e.target.src="/default-product.png"}} />
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-gray-600 mt-2">{desc}</p>
    </div>
  );
}
