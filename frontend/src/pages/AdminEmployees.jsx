// frontend/src/pages/AdminEmployees.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminEmployees() {
  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const { token } = useAuth();
  const [emps, setEmps] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", role: "employee", salary: 0 });
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (token) fetchEmps();
    // eslint-disable-next-line
  }, [token]);

  const fetchEmps = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/employees`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setEmps(data.employees || []);
    } catch (err) {
      console.error("fetchEmps err:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `${API}/api/admin/employees/${editingId}` : `${API}/api/admin/employees`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed");
      setForm({ name: "", email: "", role: "employee", salary: 0 });
      setEditingId(null);
      fetchEmps();
    } catch (err) {
      console.error(err);
      alert("Error saving");
    }
  };

  const handleEdit = (emp) => {
    setEditingId(emp._id);
    setForm({ name: emp.name, email: emp.email, role: emp.role, salary: emp.salary || 0 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete employee?")) return;
    try {
      const res = await fetch(`${API}/api/admin/employees/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) return alert(data.message || "Delete failed");
      fetchEmps();
    } catch (err) {
      console.error(err);
      alert("Delete error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Manage Employees</h2>

      <div className="p-4 bg-white rounded shadow mb-6">
        <h3 className="font-medium mb-2">{editingId ? "Edit Employee" : "Add Employee"}</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input name="name" value={form.name} onChange={(e)=>setForm({...form, name: e.target.value})} placeholder="Name" required className="border p-2" />
          <input name="email" value={form.email} onChange={(e)=>setForm({...form, email: e.target.value})} placeholder="Email" required className="border p-2" />
          <input name="role" value={form.role} onChange={(e)=>setForm({...form, role: e.target.value})} placeholder="Role" className="border p-2" />
          <input name="salary" type="number" value={form.salary} onChange={(e)=>setForm({...form, salary: Number(e.target.value)})} placeholder="Salary" className="border p-2" />
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">{editingId ? "Update" : "Add"}</button>
            {editingId && <button type="button" onClick={()=>{ setEditingId(null); setForm({ name:"", email:"", role:"employee", salary:0 }); }} className="px-4 py-2 bg-gray-300 rounded">Cancel</button>}
          </div>
        </form>
      </div>

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-medium mb-2">Employees {loading ? "(Loading...)" : ""}</h3>
        <div className="space-y-3">
          {emps.map(e => (
            <div key={e._id} className="flex items-center justify-between border-b py-2">
              <div>
                <div className="font-medium">{e.name}</div>
                <div className="text-sm text-gray-600">{e.email} • {e.role}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={()=>handleEdit(e)} className="px-3 py-1 bg-blue-600 text-white rounded">Edit</button>
                <button onClick={()=>handleDelete(e._id)} className="px-3 py-1 bg-red-500 text-white rounded">Delete</button>
              </div>
            </div>
          ))}
          {!emps.length && <div className="text-sm text-gray-600">No employees.</div>}
        </div>
      </div>
    </div>
  );
}
