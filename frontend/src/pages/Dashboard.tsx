import { useEffect, useState, useCallback } from "react";
import { RefreshCw, Download, Zap, Filter, X, TrendingUp, TrendingDown, Truck, Package, Clock, Fuel, AlertTriangle, CheckCircle } from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Tooltip as MapTooltip } from "react-leaflet";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getDashboardStats, getParcels, getActiveTrips, clusterParcels, getRoutes, getAlerts } from "../services/api";
import type { Parcel, Trip, RouteItem, DashboardStats, AlertItem } from "../types";

const STATUS_COLORS: Record<string, string> = {
  delivered: "#16A34A",
  in_transit: "#1D4ED8",
  pending: "#A73400",
  failed: "#EF4444",
};

function KPI({ title, value, unit, icon, color, trend }: {
  title: string; value: number | string; unit?: string;
  icon: React.ReactNode; color: string;
  trend?: { dir: "up" | "down"; pct: number };
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600", green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600", red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className={`rounded-xl p-2 ${colors[color] || colors.blue}`}>{icon}</span>
      </div>
      <div className="mt-3 flex items-end gap-2">
        <p className="text-3xl font-bold text-slate-900">{value}</p>
        {unit && <p className="mb-1 text-sm text-slate-500">{unit}</p>}
      </div>
      {trend && (
        <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend.dir === "up" ? "text-green-600" : "text-orange-600"}`}>
          {trend.dir === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          <span>{trend.pct}% vs last week</span>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [activeTrips, setActiveTrips] = useState<Trip[]>([]);
  const [clusters, setClusters] = useState<{ parcel_id: number; cluster_id: number; lat: number; lng: number; color: string }[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [dashboard, parcelData, tripData, alertData] = await Promise.all([
        getDashboardStats(), getParcels(), getActiveTrips(), getAlerts(),
      ]);
      setStats(dashboard);
      setParcels(parcelData.slice(0, 8));
      setActiveTrips(tripData.slice(0, 6));
      setAlerts(alertData.filter((a) => !a.is_read).slice(0, 5));
      const clustered = await clusterParcels(3);
      setClusters(clustered.clusters);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleRefresh = () => { setRefreshing(true); loadAll(); };

  const donutData = stats?.delivery_status_breakdown.map((d) => ({
    name: d.status.replace("_", " "),
    value: d.count,
    color: STATUS_COLORS[d.status] || "#94A3B8",
  })) || [];

  const weeklyData = [
    { day: "Mon", delivered: 12, pending: 4 },
    { day: "Tue", delivered: 18, pending: 6 },
    { day: "Wed", delivered: 14, pending: 3 },
    { day: "Thu", delivered: 22, pending: 8 },
    { day: "Fri", delivered: 19, pending: 5 },
    { day: "Sat", delivered: 17, pending: 2 },
    { day: "Sun", delivered: 20, pending: 7 },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-[1.25rem] bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Workflow Banner */}
      <div className="overflow-x-auto">
        <div className="flex items-center gap-0 min-w-max rounded-[1.25rem] bg-white shadow-soft px-4 py-3">
          {["Add Parcels","Geocode","Cluster","Plan Routes","Assign Vehicles","Optimize Load","Dispatch","Track Live","Reports"].map((step, i, arr) => (
            <div key={step} className="flex items-center">
              <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-50 text-slate-700 border border-slate-200 whitespace-nowrap">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold">{i + 1}</span>
                {step}
              </span>
              {i < arr.length - 1 && <span className="mx-1 text-slate-300 text-sm">›</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div />
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
            <Filter size={15} /> Filters
          </button>
          <button onClick={handleRefresh}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 ${refreshing ? "opacity-60 cursor-not-allowed" : ""}`}>
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
            <Download size={15} /> Export
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Zap size={15} /> Optimize Fleet
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Dashboard Filters</h3>
            <button onClick={() => setShowFilters(false)} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">From Date</label>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">To Date</label>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="flex items-end gap-2">
              <button onClick={() => { setDateFrom(""); setDateTo(""); }}
                className="flex-1 rounded-xl border px-3 py-2 text-sm">Reset</button>
              <button onClick={loadAll}
                className="flex-1 rounded-xl bg-primary px-3 py-2 text-sm text-white">Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* Primary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPI title="Total Deliveries" value={stats?.total_deliveries ?? 0} icon={<Package size={16} />} color="blue" trend={{ dir: "up", pct: 14 }} />
        <KPI title="Active Vehicles" value={stats?.active_vehicles ?? 0} icon={<Truck size={16} />} color="green" trend={{ dir: "up", pct: 6 }} />
        <KPI title="On-Time Rate" value={`${stats?.on_time_rate ?? 0}%`} icon={<CheckCircle size={16} />} color="purple" trend={{ dir: "up", pct: 3 }} />
        <KPI title="Total Distance" value={Math.round(stats?.total_distance_km ?? 0)} unit="km" icon={<TrendingUp size={16} />} color="orange" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPI title="Fuel Usage" value={stats?.fuel_usage_liters ?? 0} unit="L" icon={<Fuel size={16} />} color="orange" trend={{ dir: "down", pct: 5 }} />
        <KPI title="Avg Delivery Time" value={stats?.avg_delivery_time_min ?? 0} unit="min" icon={<Clock size={16} />} color="blue" trend={{ dir: "down", pct: 8 }} />
        <KPI title="Fleet Utilization" value={`${stats?.vehicle_utilization_percent ?? 0}%`} icon={<Truck size={16} />} color="green" trend={{ dir: "up", pct: 4 }} />
        <KPI title="Delayed Deliveries" value={stats?.delayed_deliveries ?? 0} icon={<AlertTriangle size={16} />} color="red" trend={{ dir: "down", pct: 2 }} />
      </div>

      {/* Map + Donut */}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Delivery Heatmap</h2>
          <div className="h-[400px] overflow-hidden rounded-2xl">
            <MapContainer center={[7.8731, 80.7718]} zoom={7} className="h-full w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {clusters.map((c) => (
                <CircleMarker key={c.parcel_id} center={[c.lat, c.lng]} radius={8}
                  pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.6, weight: 1 }}>
                  <MapTooltip>Cluster {c.cluster_id + 1}</MapTooltip>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Delivery Status</h2>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                    {donutData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Fleet Status</h2>
            <div className="space-y-3">
              {[
                { label: "Active Routes", value: stats?.active_routes ?? 0, color: "bg-blue-500" },
                { label: "Active Vehicles", value: stats?.active_vehicles ?? 0, color: "bg-green-500" },
                { label: "Delayed", value: stats?.delayed_deliveries ?? 0, color: "bg-red-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                    <span className="text-sm text-slate-700">{item.label}</span>
                  </div>
                  <span className="font-bold text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Weekly chart + Active Trips */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Weekly Delivery Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="delivered" fill="#16A34A" radius={[6, 6, 0, 0]} name="Delivered" />
                <Bar dataKey="pending" fill="#A73400" radius={[6, 6, 0, 0]} name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Active Trips</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {activeTrips.length === 0 ? (
              <p className="text-sm text-slate-500">No active trips</p>
            ) : activeTrips.map((trip) => (
              <div key={trip.id} className="rounded-2xl border border-slate-100 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">{trip.driver_name}</p>
                  {trip.is_delayed && (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">DELAYED</span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{trip.trip_code}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${trip.progress_percent}%` }} />
                </div>
                <p className="mt-1 text-xs text-slate-500">{trip.completed_stops}/{trip.total_stops} stops</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Parcels + Alerts */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Parcels</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-3 text-left font-medium text-slate-500">Tracking</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Recipient</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Status</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Priority</th>
                  <th className="pb-3 text-right font-medium text-slate-500">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {parcels.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-mono text-xs text-slate-600">{p.tracking_number}</td>
                    <td className="py-3 text-slate-900">{p.recipient_name}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        p.status === "delivered" ? "bg-green-100 text-green-700" :
                        p.status === "in_transit" ? "bg-blue-100 text-blue-700" :
                        p.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                      }`}>{p.status.replace("_", " ")}</span>
                    </td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        p.priority === "urgent" ? "bg-red-100 text-red-700" :
                        p.priority === "high" ? "bg-orange-100 text-orange-700" :
                        p.priority === "medium" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                      }`}>{p.priority || "medium"}</span>
                    </td>
                    <td className="py-3 text-right text-slate-600">{p.weight_kg}kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Unread Alerts</h2>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-sm text-slate-500">No unread alerts</p>
            ) : alerts.map((a) => (
              <div key={a.id} className={`rounded-2xl p-3 ${
                a.type === "error" ? "bg-red-50 border border-red-100" :
                a.type === "warning" ? "bg-yellow-50 border border-yellow-100" :
                a.type === "success" ? "bg-green-50 border border-green-100" : "bg-blue-50 border border-blue-100"
              }`}>
                <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
