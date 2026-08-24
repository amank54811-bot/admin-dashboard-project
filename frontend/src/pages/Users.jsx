import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const ROLE_STYLE = {
  admin: "bg-signal/15 text-signal",
  manager: "bg-alert/15 text-alert",
  viewer: "bg-mute/15 text-mute",
};

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);

  const load = () => api.get("/users").then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const changeRole = async (id, role) => {
    await api.patch(`/users/${id}/role`, { role });
    load();
  };

  const toggleStatus = async (id, isActive) => {
    await api.patch(`/users/${id}/status`, { isActive: !isActive });
    load();
  };

  return (
    <Layout>
      <header className="mb-6">
        <h1 className="font-display font-bold text-2xl">Access Control</h1>
        <p className="text-mute text-sm mt-1">{users.length} accounts · manage roles and activation</p>
      </header>

      <div className="bg-panel border border-line rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase text-mute">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Last login</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-line/50 hover:bg-panel2/40">
                <td className="px-5 py-3">{u.name}</td>
                <td className="px-5 py-3 text-mute">{u.email}</td>
                <td className="px-5 py-3">
                  <select
                    value={u.role}
                    disabled={u._id === me._id}
                    onChange={(e) => changeRole(u._id, e.target.value)}
                    className={`text-xs font-mono px-2 py-1 rounded-full border-0 ${ROLE_STYLE[u.role]} disabled:opacity-60`}
                  >
                    <option value="admin">admin</option>
                    <option value="manager">manager</option>
                    <option value="viewer">viewer</option>
                  </select>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${u.isActive ? "bg-signal/15 text-signal" : "bg-alert/15 text-alert"}`}>
                    {u.isActive ? "active" : "deactivated"}
                  </span>
                </td>
                <td className="px-5 py-3 text-mute font-mono text-xs">
                  {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : "never"}
                </td>
                <td className="px-5 py-3 text-right">
                  {u._id !== me._id && (
                    <button
                      onClick={() => toggleStatus(u._id, u.isActive)}
                      className="text-xs text-mute hover:text-paper underline focus-ring"
                    >
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
