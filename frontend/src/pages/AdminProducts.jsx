// frontend/src/pages/AdminProducts.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminProducts() {
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const { token } = useAuth();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
    stock: "",
    rating: "",
    image: "",
    description: ""
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (!res.ok) {
        console.warn("Products fetch returned", res.status);
        setProducts([]);
        return;
      }
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        console.warn("Products returned non-JSON:", await res.text());
        setProducts([]);
        return;
      }
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data.products || data.data || [];
      setProducts(arr);
    } catch (err) {
      console.error("fetchProducts err:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFile = (e) => setFile(e.target.files[0] || null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return alert("Please login as admin to add products.");

    // basic validation
    if (!form.name || form.price === "") return alert("Name and Price are required");

    try {
      const url = editingId
        ? `${API_BASE}/api/products/${editingId}`
        : `${API_BASE}/api/products`;
      const method = editingId ? "PUT" : "POST";

      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("price", form.price);
      fd.append("category", form.category);
      fd.append("stock", form.stock);
      fd.append("rating", form.rating);
      fd.append("description", form.description);
      if (file) fd.append("image", file);

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` }, // do NOT set Content-Type for FormData
        body: fd,
      });

      // If response not OK, show returned text (could be HTML error or JSON message)
      if (!res.ok) {
        const text = await res.text();
        console.error("Product save failed:", res.status, text);
        // Try show short message
        try {
          // if JSON, parse and show message
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("application/json")) {
            const json = JSON.parse(text);
            alert(json.message || `Server error ${res.status}`);
          } else {
            // plain text or HTML
            alert(`Server error ${res.status}: ${text.slice(0, 200)}`);
          }
        } catch (e) {
          alert(`Server error ${res.status}`);
        }
        return;
      }

      // parse JSON when available
      const ct = res.headers.get("content-type") || "";
      let data = null;
      if (ct.includes("application/json")) {
        data = await res.json();
      }

      setForm({ name: "", price: "", category: "", stock: "", rating: "", image: "", description: "" });
      setFile(null);
      setEditingId(null);
      await fetchProducts();
      alert(editingId ? "Product updated" : "Product added");
    } catch (err) {
      console.error("Error saving product:", err);
      alert("Error saving product. Check console for details.");
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || "",
      price: p.price || "",
      category: p.category || "",
      stock: p.stock || "",
      rating: p.rating || "",
      image: p.image || "",
      description: p.description || ""
    });
    setFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    if (!token) return alert("Login as admin");

    try {
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Delete failed:", res.status, text);
        alert(`Delete failed: ${text.slice(0, 200)}`);
        return;
      }

      // If server returns JSON, consume it
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("application/json")) await res.json();

      fetchProducts();
      alert("Product deleted");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete error. See console.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Manage Products</h2>

      {/* Form */}
      <div className="p-4 bg-white rounded shadow mb-6">
        <h3 className="font-medium mb-2">{editingId ? "Edit Product" : "Add Product"}</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input name="name" value={form.name} onChange={handleChange} placeholder="Name" required className="border p-2" />
          <input name="price" value={form.price} onChange={handleChange} placeholder="Price" type="number" required className="border p-2" />
          <input name="category" value={form.category} onChange={handleChange} placeholder="Category" className="border p-2" />
          <input name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" type="number" className="border p-2" />
          <input name="rating" value={form.rating} onChange={handleChange} placeholder="Rating" type="number" step="0.1" className="border p-2" />
          <div className="border p-2 flex items-center">
            <input type="file" accept="image/*" onChange={handleFile} />
            {file && <span className="ml-3 text-sm text-gray-600">{file.name}</span>}
          </div>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="border p-2 md:col-span-2" />
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">
              {editingId ? "Update" : "Add"}
            </button>
            {editingId && (
              <button type="button"
                onClick={() => { setEditingId(null); setForm({ name:"",price:"",category:"",stock:"",rating:"",image:"",description:"" }); setFile(null); }}
                className="px-4 py-2 bg-gray-300 rounded">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded shadow p-4">
        <h3 className="font-medium mb-2">Existing Products {loading ? "(Loading...)" : ""}</h3>
        <div className="space-y-3">
          {products.map(p => (
            <div key={p._id} className="flex items-center justify-between border-b py-2">
              <div className="flex items-center gap-3">
                <img
                  src={p.image ? `${API_BASE}${p.image}` : "/default-product.png"}
                  alt={p.name}
                  className="w-12 h-12 object-cover rounded"
                />
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-sm text-gray-600">₹{p.price} • {p.category}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(p)} className="px-3 py-1 bg-blue-600 text-white rounded">Edit</button>
                <button onClick={() => handleDelete(p._id)} className="px-3 py-1 bg-red-500 text-white rounded">Delete</button>
              </div>
            </div>
          ))}
          {!products.length && <div className="text-sm text-gray-600">No products yet.</div>}
        </div>
      </div>
    </div>
  );
}
