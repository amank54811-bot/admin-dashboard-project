import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, Boxes, Users, Activity, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutGrid, roles: ["admin", "manager", "viewer"] },
  { to: "/items", label: "Inventory", icon: Boxes, roles: ["admin", "manager", "viewer"] },
  { to: "/users", label: "Access Control", icon: Users, roles: ["admin"] },
  { to: "/activity", label: "Activity Log", icon: Activity, roles: ["admin", "manager"] },
];

const ROLE_COLOR = {
  admin: "text-signal",
  manager: "text-alert",
  viewer: "text-mute",
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visibleNav = NAV.filter((item) => item.roles.includes(user?.role));

  return (
    <div className="min-h-screen flex bg-ink">
      {/* Sidebar — numbered access levels instead of decorative icons only */}
      <aside className="w-64 shrink-0 border-r border-line bg-panel flex flex-col">
        <div className="px-6 py-6 border-b border-line">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-signal" strokeWidth={1.75} />
            <span className="font-display font-bold text-lg tracking-tight">Control Deck</span>
          </div>
          <p className="font-mono text-[11px] text-mute mt-1 uppercase tracking-widest">
            clearance: <span className={ROLE_COLOR[user?.role]}>{user?.role}</span>
          </p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {visibleNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors focus-ring ${
                  isActive
                    ? "bg-panel2 text-paper border-l-2 border-signal pl-[10px]"
                    : "text-mute hover:text-paper hover:bg-panel2/60"
                }`
              }
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-line">
          <div className="px-3 py-2 mb-2">
            <p className="text-sm text-paper truncate">{user?.name}</p>
            <p className="text-xs text-mute truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-mute hover:text-alert hover:bg-panel2/60 transition-colors focus-ring"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">{children}</div>
      </main>
    </div>
  );
}
