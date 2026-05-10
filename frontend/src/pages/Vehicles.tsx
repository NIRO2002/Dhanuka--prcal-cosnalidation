import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Filter, X, Truck, Wrench, Fuel, User, ChevronLeft, ChevronRight } from "lucide-react";
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from "../services/api";
import type { Vehicle } from "../types";

const ITEMS_PER_PAGE = 9;

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  inactive: "bg-slate-100 text-slate-600",
  maintenance: "bg-orange-100 text-orange-700",
};

const maintColors: Record<string, string> = {
  operational: "bg-green-100 text-green-700",
  due_soon: "bg-yellow-100 text-yellow-700",
  scheduled: "bg-blue-100 text-blue-700",
  in_progress: "bg-orange-100 text-orange-700",
};

const availColors: Record<string, string> = {
  available: "bg-green-100 text-green-700",
  assigned: "bg-blue-100 text-blue-700",
  on_trip: "bg-purple-100 text-purple-700",
  maintenance: "bg-red-100 text-red-700",
};

function VehicleDetailModal({ vehicle, onClose, onSave }: { vehicle: Vehicle; onClose: () => void; onSave: (v: Partial<Vehicle>) => void }) {
  const [form, setForm] = useState<Partial<Vehicle>>(vehicle);
  const set = (k: keyof Vehicle, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Vehicle Details — {vehicle.name}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
        </div>
        <div className="p-6 grid gap-4 sm:grid-cols-2">
          {([
            ["name", "Name", "text"], ["license_plate", "License Plate", "text"],
            ["capacity_kg", "Capacity (kg)", "number"], ["fuel_efficiency_kmpl", "Fuel Efficiency (km/L)", "number"],
            ["max_stack_weight_kg", "Max Stack Weight (kg)", "number"], ["fuel_level_percent", "Fuel Level (%)", "number"],
            ["driver_name", "Assigned Driver", "text"],
          ] as [keyof Vehicle, string, string][]).map(([key, label, type]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <input type={type} value={(form[key] as string | number) ?? ""}
                onChange={e => set(key, type === "number" ? Number(e.target.value) : e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30" />
            </div>
          ))}
          {([
            ["type", "Vehicle Type", ["van", "truck", "bike"]],
            ["status", "Status", ["active", "inactive", "maintenance"]],
            ["fuel_type", "Fuel Type", ["diesel", "petrol", "electric", "hybrid"]],
            ["maintenance_status", "Maintenance Status", ["operational", "due_soon", "scheduled", "in_progress"]],
            ["availability_status", "Availability", ["available", "assigned", "on_trip", "maintenance"]],
          ] as [keyof Vehicle, string, string[]][]).map(([key, label, opts]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <select value={(form[key] as string) ?? ""}
                onChange={e => set(key, e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30">
                {opts.map(o => <option key={o} value={o}>{o.replace(/_/g, " ")}</option>)}
              </select>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <input type="checkbox" id="fridge" checked={!!form.refrigeration_support}
              onChange={e => set("refrigeration_support", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300" />
            <label htmlFor="fridge" className="text-sm text-slate-700">Refrigeration Support</label>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
          <button onClick={() => onSave(form)} className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save Changes</button>
        </div>
      </div>
    </div>
  );
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [detailVehicle, setDetailVehicle] = useState<Vehicle | null>(null);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);

  const load = async () => {
    setIsLoading(true);
    try { setVehicles(await getVehicles()); } catch (e) { console.error(e); } finally { setIsLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => vehicles.filter(v => {
    const q = query.toLowerCase();
    const matchQ = v.name.toLowerCase().includes(q) || v.license_plate.toLowerCase().includes(q) || (v.driver_name || "").toLowerCase().includes(q);
    const matchS = statusFilter.length === 0 || statusFilter.includes(v.status);
    const matchT = typeFilter.length === 0 || typeFilter.includes(v.type);
    return matchQ && matchS && matchT;
  }), [vehicles, query, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const stats = useMemo(() => ({
    total: vehicles.length,
    active: vehicles.filter(v => v.status === "active").length,
    maintenance: vehicles.filter(v => v.status === "maintenance").length,
    inactive: vehicles.filter(v => v.status === "inactive").length,
  }), [vehicles]);

  const handleSave = async (data: Partial<Vehicle>) => {
    if (!detailVehicle) return;
    try {
      if (detailVehicle.id) await updateVehicle(detailVehicle.id, data);
      setDetailVehicle(null);
      await load();
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this vehicle?")) return;
    try { await deleteVehicle(id); setVehicles(v => v.filter(x => x.id !== id)); } catch (e) { console.error(e); }
  };

  const toggleFilter = (arr: string[], val: string, set: (a: string[]) => void) => {
    set(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Fleet Vehicles</h1>
          <p className="mt-1 text-slate-500">Manage and monitor your delivery vehicle fleet</p>
        </div>
        <button onClick={() => setDetailVehicle({ id: 0, name: "", license_plate: "", type: "van", capacity_kg: 1000, status: "active" })}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[["Total", stats.total, "text-slate-900"], ["Active", stats.active, "text-green-600"], ["Maintenance", stats.maintenance, "text-orange-600"], ["Inactive", stats.inactive, "text-slate-500"]].map(([label, val, cls]) => (
          <div key={label as string} className="rounded-[1.25rem] bg-white p-5 shadow-soft">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className={`mt-2 text-3xl font-bold ${cls}`}>{val}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={17} />
          <input value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search vehicles, plates, drivers..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-primary/30" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-slate-50">
          <Filter size={15} /> Filters {(statusFilter.length + typeFilter.length) > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-white">{statusFilter.length + typeFilter.length}</span>}
        </button>
      </div>

      {showFilters && (
        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Filters</h3>
            <button onClick={() => { setStatusFilter([]); setTypeFilter([]); setPage(1); }} className="text-xs text-primary">Reset</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Status</p>
              <div className="flex flex-wrap gap-2">
                {["active", "inactive", "maintenance"].map(s => (
                  <button key={s} onClick={() => toggleFilter(statusFilter, s, setStatusFilter)}
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize border transition ${statusFilter.includes(s) ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Type</p>
              <div className="flex flex-wrap gap-2">
                {["van", "truck", "bike"].map(t => (
                  <button key={t} onClick={() => toggleFilter(typeFilter, t, setTypeFilter)}
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize border transition ${typeFilter.includes(t) ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-56 animate-pulse rounded-[1.25rem] bg-slate-100" />)}
        </div>
      ) : paged.length === 0 ? (
        <div className="rounded-[1.25rem] bg-white p-12 text-center shadow-soft">
          <Truck size={40} className="mx-auto mb-4 text-slate-300" />
          <p className="font-semibold text-slate-700">No vehicles found</p>
          <p className="mt-1 text-sm text-slate-500">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {paged.map(v => (
            <div key={v.id} className="rounded-[1.25rem] bg-white p-5 shadow-soft hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setDetailVehicle(v)}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-slate-900 text-lg">{v.name}</p>
                  <p className="text-sm text-slate-400 font-mono">{v.license_plate}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusColors[v.status] || "bg-slate-100"}`}>
                  {v.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Truck size={13} className="text-slate-400" />
                  <span className="capitalize">{v.type}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Fuel size={13} className="text-slate-400" />
                  <span className="capitalize">{v.fuel_type || "diesel"}</span>
                </div>
                {v.driver_name && (
                  <div className="flex items-center gap-1.5 text-slate-600 col-span-2">
                    <User size={13} className="text-slate-400" />
                    <span>{v.driver_name}</span>
                  </div>
                )}
              </div>

              {/* Fuel Bar */}
              {v.fuel_level_percent !== undefined && (
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Fuel</span><span>{v.fuel_level_percent?.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${(v.fuel_level_percent || 0) < 25 ? "bg-red-500" : (v.fuel_level_percent || 0) < 50 ? "bg-yellow-500" : "bg-green-500"}`}
                      style={{ width: `${v.fuel_level_percent}%` }} />
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${maintColors[v.maintenance_status || "operational"] || ""}`}>
                  <Wrench size={9} className="inline mr-0.5" />{v.maintenance_status?.replace(/_/g, " ") || "operational"}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${availColors[v.availability_status || "available"] || ""}`}>
                  {v.availability_status?.replace(/_/g, " ") || "available"}
                </span>
              </div>

              <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
                <button onClick={() => setDetailVehicle(v)}
                  className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => handleDelete(v.id)}
                  className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="rounded-xl border p-2 disabled:opacity-40 hover:bg-slate-50"><ChevronLeft size={16} /></button>
          <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="rounded-xl border p-2 disabled:opacity-40 hover:bg-slate-50"><ChevronRight size={16} /></button>
        </div>
      )}

      {detailVehicle && (
        <VehicleDetailModal vehicle={detailVehicle} onClose={() => setDetailVehicle(null)} onSave={handleSave} />
      )}
    </div>
  );
}
