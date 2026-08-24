import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import Layout from "../components/Layout";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const EMPTY = { name: "", category: "hardware", revenue: 0, unitsSold: 0, status: "active" };

export default function Items() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const canWrite = user?.role === "admin" || user?.role === "manager";
  const canDelete = user?.role === "admin";

  const load = () => api.get("/items").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/items/${editingId}`, form);
    } else {
      await api.post("/items", form);
    }
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(false);
    load();
  };

  const edit = (item) => {
    setForm({ name: item.name, category: item.category, revenue: item.revenue, unitsSold: item.unitsSold, status: item.status });
    setEditingId(item._id);
    setShowForm(true);
  };

  const remove = async (id) => {
    if (!confirm("Delete this item?")) return;
    await api.delete(`/items/${id}`);
    load();
  };

  return (
    <Layout>
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Inventory</h1>
          <p className="text-mute text-sm mt-1">{items.length} tracked items</p>
        </div>
        {canWrite && (
          <button
            onClick={() => { setForm(EMPTY); setEditingId(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-signal text-ink text-sm font-medium px-4 py-2 rounded-md hover:opacity-90 focus-ring"
          >
            <Plus className="w-4 h-4" /> Add item
          </button>
        )}
      </header>

      {showForm && (
        <form onSubmit={submit} className="bg-panel border border-line rounded-lg p-5 mb-6 grid grid-cols-5 gap-3 items-end">
          <div className="col-span-2">
            <label className="block text-xs font-mono uppercase text-mute mb-1">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-panel2 border border-line rounded-md px-3 py-2 text-sm focus-ring outline-none" />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-mute mb-1">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-panel2 border border-line rounded-md px-3 py-2 text-sm focus-ring outline-none">
              <option value="hardware">hardware</option>
              <option value="software">software</option>
              <option value="service">service</option>
              <option value="subscription">subscription</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase text-mute mb-1">Revenue</label>
            <input type="number" min="0" required value={form.revenue}
              onChange={(e) => setForm({ ...form, revenue: Number(e.target.value) })}
              className="w-full bg-panel2 border border-line rounded-md px-3 py-2 text-sm focus-ring outline-none" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-signal text-ink text-sm font-medium py-2 rounded-md hover:opacity-90 focus-ring">
              {editingId ? "Save" : "Create"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-2 rounded-md border border-line text-mute hover:text-paper focus-ring">
              <X className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      <div className="bg-panel border border-line rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase text-mute">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Revenue</th>
              <th className="px-5 py-3">Units</th>
              <th className="px-5 py-3">Status</th>
              {(canWrite || canDelete) && <th className="px-5 py-3"></th>}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-b border-line/50 hover:bg-panel2/40">
                <td className="px-5 py-3">{item.name}</td>
                <td className="px-5 py-3 text-mute">{item.category}</td>
                <td className="px-5 py-3 font-mono">${item.revenue.toLocaleString()}</td>
                <td className="px-5 py-3 font-mono">{item.unitsSold}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                    item.status === "active" ? "bg-signal/15 text-signal" :
                    item.status === "paused" ? "bg-alert/15 text-alert" : "bg-mute/15 text-mute"
                  }`}>
                    {item.status}
                  </span>
                </td>
                {(canWrite || canDelete) && (
                  <td className="px-5 py-3 flex gap-2 justify-end">
                    {canWrite && (
                      <button onClick={() => edit(item)} className="text-mute hover:text-signal focus-ring">
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {canDelete && (
                      <button onClick={() => remove(item._id)} className="text-mute hover:text-alert focus-ring">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
