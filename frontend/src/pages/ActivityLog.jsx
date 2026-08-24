import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../api/client";

export default function ActivityLog() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get("/stats/recent-activity").then((r) => setLogs(r.data));
  }, []);

  return (
    <Layout>
      <header className="mb-6">
        <h1 className="font-display font-bold text-2xl">Activity Log</h1>
        <p className="text-mute text-sm mt-1">Most recent 15 audited actions.</p>
      </header>

      <div className="bg-panel border border-line rounded-lg divide-y divide-line/50">
        {logs.map((log) => (
          <div key={log._id} className="px-5 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-sm">
                <span className="font-mono text-signal">{log.action}</span>
                {log.details && <span className="text-mute"> — {log.details}</span>}
              </p>
              <p className="text-xs text-mute mt-0.5">{log.user?.name || "system"} · {log.user?.email}</p>
            </div>
            <span className="text-xs font-mono text-mute">
              {new Date(log.createdAt).toLocaleString()}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <p className="px-5 py-8 text-center text-mute text-sm">No activity yet.</p>
        )}
      </div>
    </Layout>
  );
}
