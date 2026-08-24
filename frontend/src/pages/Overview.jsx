import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { DollarSign, Boxes, Users, Zap } from "lucide-react";
import Layout from "../components/Layout";
import api from "../api/client";

const PIE_COLORS = ["#5EEAD4", "#F2795C", "#7E8C90", "#3B4A4F"];

function KpiCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="bg-panel border border-line rounded-lg p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-widest text-mute">{label}</span>
        <Icon className={`w-4 h-4 ${accent}`} strokeWidth={1.75} />
      </div>
      <p className="font-display font-bold text-2xl">{value}</p>
    </div>
  );
}

export default function Overview() {
  const [overview, setOverview] = useState(null);
  const [trend, setTrend] = useState([]);
  const [byCategory, setByCategory] = useState([]);

  useEffect(() => {
    api.get("/stats/overview").then((r) => setOverview(r.data));
    api.get("/stats/revenue-trend").then((r) => setTrend(r.data));
    api.get("/stats/revenue-by-category").then((r) => setByCategory(r.data));
  }, []);

  return (
    <Layout>
      <header className="mb-8">
        <h1 className="font-display font-bold text-2xl">Overview</h1>
        <p className="text-mute text-sm mt-1">Live snapshot across all tracked inventory and accounts.</p>
      </header>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <KpiCard
          icon={DollarSign}
          label="Total Revenue"
          value={overview ? `$${overview.totalRevenue.toLocaleString()}` : "—"}
          accent="text-signal"
        />
        <KpiCard
          icon={Boxes}
          label="Total Items"
          value={overview?.totalItems ?? "—"}
          accent="text-alert"
        />
        <KpiCard
          icon={Zap}
          label="Active Items"
          value={overview?.activeItems ?? "—"}
          accent="text-signal"
        />
        <KpiCard
          icon={Users}
          label="Total Users"
          value={overview?.totalUsers ?? "—"}
          accent="text-mute"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-panel border border-line rounded-lg p-5">
          <h2 className="font-display font-bold text-sm mb-4">Revenue trend</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trend}>
              <CartesianGrid stroke="#2A363A" strokeDasharray="3 3" />
              <XAxis dataKey="period" stroke="#7E8C90" fontSize={12} />
              <YAxis stroke="#7E8C90" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#1F2A2E", border: "1px solid #2A363A", borderRadius: 6 }}
                labelStyle={{ color: "#ECEFEE" }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#5EEAD4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-panel border border-line rounded-lg p-5">
          <h2 className="font-display font-bold text-sm mb-4">Revenue by category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={byCategory}
                dataKey="revenue"
                nameKey="category"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {byCategory.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#1F2A2E", border: "1px solid #2A363A", borderRadius: 6 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {byCategory.map((c, i) => (
              <div key={c.category} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-mute">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  {c.category}
                </span>
                <span className="font-mono text-paper">${c.revenue.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
