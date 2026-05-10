import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Truck,
  Package,
  Map,
  GitBranch,
  Weight,
  Radio,
  Bell,
  BarChart2,
  Settings,
} from "lucide-react";

const navItems = [
  { path: "/dashboard", label: "Delivery Dashboard", icon: LayoutDashboard },
  { path: "/vehicles", label: "Vehicles", icon: Truck },
  { path: "/parcels", label: "Parcels", icon: Package },
  { path: "/route-planning", label: "Route Planning", icon: Map },
  { path: "/clustering", label: "Clustering", icon: GitBranch },
  { path: "/load-optimization", label: "Load Optimization", icon: Weight },
  { path: "/live-trips", label: "Live Trips", icon: Radio },
  { path: "/alerts", label: "Alerts", icon: Bell, badge: 3 },
  { path: "/reports", label: "Reports", icon: BarChart2 },
  { path: "/settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:w-80 lg:flex-col bg-secondary text-slate-100 min-h-screen px-5 py-6">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="rounded-2xl bg-slate-800 p-3">
            <Map size={20} />
          </div>
          <div>
            <div className="text-xl font-semibold">FleetOpt</div>
            <div className="text-xs text-slate-400 uppercase tracking-[0.2em]">Delivery Optimization</div>
          </div>
        </div>
        <p className="text-sm text-slate-400">Optimize routes, shipments, and fleet performance from one dashboard.</p>
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? "bg-slate-800 border-l-4 border-primary text-white" : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon size={18} />
                {item.label}
              </span>
              {item.badge ? <span className="rounded-full bg-primary px-2 text-[11px] font-semibold text-white">{item.badge}</span> : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-8 pt-6 border-t border-slate-700">
        <button className="w-full rounded-2xl bg-slate-800 px-4 py-3 text-left text-sm font-medium text-slate-100 hover:bg-slate-700">
          Collapse sidebar
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
