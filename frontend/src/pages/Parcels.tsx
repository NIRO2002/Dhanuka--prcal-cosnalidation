import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Plus, Filter, Upload, Globe, X, Package, ChevronLeft, ChevronRight, CheckCircle, AlertTriangle } from "lucide-react";
import { getParcels, createParcel, updateParcel, deleteParcel, geocodeParcel, markParcelDelivered, bulkUploadParcels } from "../services/api";
import type { Parcel } from "../types";

const ITEMS_PER_PAGE = 10;

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  in_transit: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
};

const priorityStyles: Record<string, string> = {
  urgent: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  medium: "bg-blue-100 text-blue-700",
  low: "bg-slate-100 text-slate-600",
};

const fragilityIcon = (f?: string) =>
  f === "very_fragile" ? "🔴" : f === "fragile" ? "🟡" : "🟢";

function ParcelDetailModal({ parcel, vehicles, onClose, onSave }: {
  parcel: Parcel; vehicles?: { id: number; name: string }[];
  onClose: () => void; onSave: (p: Partial<Parcel>) => void;
}) {
  const [form, setForm] = useState<Partial<Parcel>>(parcel);
  const set = (k: keyof Parcel, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Parcel — {parcel.tracking_number}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
        </div>
        <div className="p-6 grid gap-4 sm:grid-cols-2">
          {([
            ["sender_name", "Sender Name", "text"], ["recipient_name", "Recipient Name", "text"],
            ["recipient_address", "Delivery Address", "text"], ["weight_kg", "Weight (kg)", "number"],
            ["length_cm", "Length (cm)", "number"], ["width_cm", "Width (cm)", "number"],
            ["height_cm", "Height (cm)", "number"], ["cod_amount", "COD Amount (LKR)", "number"],
            ["special_instructions", "Special Instructions", "text"],
          ] as [keyof Parcel, string, string][]).map(([key, label, type]) => (
            <div key={key} className={key === "recipient_address" || key === "special_instructions" ? "col-span-2" : ""}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <input type={type} value={(form[key] as string | number) ?? ""}
                onChange={e => set(key, type === "number" ? Number(e.target.value) : e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30" />
            </div>
          ))}
          {([
            ["status", "Status", ["pending", "in_transit", "delivered", "failed"]],
            ["priority", "Priority", ["low", "medium", "high", "urgent"]],
            ["fragility", "Fragility", ["none", "fragile", "very_fragile"]],
          ] as [keyof Parcel, string, string[]][]).map(([key, label, opts]) => (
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
            <input type="checkbox" id="stackable" checked={!!form.stackable}
              onChange={e => set("stackable", e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            <label htmlFor="stackable" className="text-sm text-slate-700">Stackable</label>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
          <button onClick={() => onSave(form)} className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function Parcels() {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [detailParcel, setDetailParcel] = useState<Parcel | null>(null);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<string[]>([]);
  const csvRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setIsLoading(true);
    try { setParcels(await getParcels()); } catch (e) { console.error(e); } finally { setIsLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => parcels.filter(p => {
    const q = search.toLowerCase();
    const mQ = p.recipient_name.toLowerCase().includes(q) || p.tracking_number.toLowerCase().includes(q) || p.recipient_address.toLowerCase().includes(q);
    const mS = statusFilter.length === 0 || statusFilter.includes(p.status);
    const mP = priorityFilter.length === 0 || priorityFilter.includes(p.priority || "medium");
    return mQ && mS && mP;
  }), [parcels, search, statusFilter, priorityFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const stats = useMemo(() => ({
    total: parcels.length,
    pending: parcels.filter(p => p.status === "pending").length,
    in_transit: parcels.filter(p => p.status === "in_transit").length,
    delivered: parcels.filter(p => p.status === "delivered").length,
    failed: parcels.filter(p => p.status === "failed").length,
  }), [parcels]);

  const handleSave = async (data: Partial<Parcel>) => {
    try {
      if (!detailParcel) return;
      if (detailParcel.id) await updateParcel(detailParcel.id, data);
      else await createParcel(data as Omit<Parcel, "id" | "created_at">);
      setDetailParcel(null);
      await load();
      showToast("Parcel saved successfully");
    } catch (e) { showToast("Failed to save parcel", "error"); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this parcel?")) return;
    try { await deleteParcel(id); setParcels(p => p.filter(x => x.id !== id)); showToast("Parcel deleted"); }
    catch (e) { showToast("Failed to delete", "error"); }
  };

  const handleGeocode = async (id: number) => {
    setWorkingId(id);
    try { const updated = await geocodeParcel(id); setParcels(p => p.map(x => x.id === id ? updated : x)); showToast("Geocoded successfully"); }
    catch (e) { showToast("Geocoding failed", "error"); } finally { setWorkingId(null); }
  };

  const handleMarkDelivered = async (id: number) => {
    setWorkingId(id);
    try { const updated = await markParcelDelivered(id); setParcels(p => p.map(x => x.id === id ? updated : x)); showToast("Marked as delivered"); }
    catch (e) { showToast("Failed to update", "error"); } finally { setWorkingId(null); }
  };

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await bulkUploadParcels(file);
      showToast(`Uploaded ${result.created} parcels successfully`);
      await load();
    } catch (e) { showToast("CSV upload failed", "error"); }
    if (csvRef.current) csvRef.current.value = "";
  };

  const toggleFilter = (arr: string[], val: string, set: (a: string[]) => void) => {
    set(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]); setPage(1);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 rounded-xl px-5 py-3 text-sm font-medium text-white shadow-lg transition-all ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Parcels</h1>
          <p className="mt-1 text-slate-500">Manage shipments and track deliveries</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCSVUpload} />
          <button onClick={() => csvRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-slate-50">
            <Upload size={15} /> Bulk Upload CSV
          </button>
          <button onClick={() => setDetailParcel({ id: 0, tracking_number: `FOPT-${Date.now()}`, sender_name: "", recipient_name: "", recipient_address: "", weight_kg: 1, status: "pending" })}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Plus size={15} /> Add Parcel
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-5">
        {[["Total", stats.total, "text-slate-900"], ["Pending", stats.pending, "text-yellow-600"], ["In Transit", stats.in_transit, "text-blue-600"], ["Delivered", stats.delivered, "text-green-600"], ["Failed", stats.failed, "text-red-600"]].map(([l, v, c]) => (
          <div key={l as string} className="rounded-[1.25rem] bg-white p-4 shadow-soft text-center">
            <p className="text-xs font-medium text-slate-500">{l}</p>
            <p className={`mt-1 text-2xl font-bold ${c}`}>{v}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, address, tracking..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-primary/30" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-slate-50">
          <Filter size={15} /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
          <div className="flex justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Filters</h3>
            <button onClick={() => { setStatusFilter([]); setPriorityFilter([]); }} className="text-xs text-primary">Reset</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Status</p>
              <div className="flex flex-wrap gap-2">
                {["pending", "in_transit", "delivered", "failed"].map(s => (
                  <button key={s} onClick={() => toggleFilter(statusFilter, s, setStatusFilter)}
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize border transition ${statusFilter.includes(s) ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Priority</p>
              <div className="flex flex-wrap gap-2">
                {["urgent", "high", "medium", "low"].map(p => (
                  <button key={p} onClick={() => toggleFilter(priorityFilter, p, setPriorityFilter)}
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize border transition ${priorityFilter.includes(p) ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-[1.25rem] bg-white shadow-soft overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : paged.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="font-semibold text-slate-700">No parcels found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {["Tracking", "Recipient", "Address", "Weight", "Status", "Priority", "Fragility", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paged.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.tracking_number}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{p.recipient_name}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">{p.recipient_address}</td>
                    <td className="px-4 py-3 text-slate-700">{p.weight_kg}kg</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusStyles[p.status]}`}>
                        {p.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${priorityStyles[p.priority || "medium"]}`}>
                        {p.priority || "medium"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">{fragilityIcon(p.fragility)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setDetailParcel(p)}
                          className="rounded-lg border px-2 py-1 text-xs text-slate-700 hover:bg-slate-50">Edit</button>
                        <button onClick={() => handleGeocode(p.id)} disabled={workingId === p.id}
                          title="Geocode address" className="rounded-lg border px-2 py-1 text-xs text-slate-700 hover:bg-slate-50">
                          <Globe size={12} />
                        </button>
                        {p.status !== "delivered" && (
                          <button onClick={() => handleMarkDelivered(p.id)} disabled={workingId === p.id}
                            title="Mark delivered" className="rounded-lg border border-green-200 px-2 py-1 text-xs text-green-700 hover:bg-green-50">
                            <CheckCircle size={12} />
                          </button>
                        )}
                        <button onClick={() => handleDelete(p.id)}
                          className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50">✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="rounded-xl border p-2 disabled:opacity-40"><ChevronLeft size={16} /></button>
          <span className="text-sm text-slate-600">Page {page} of {totalPages} ({filtered.length} parcels)</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="rounded-xl border p-2 disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
      )}

      {/* Geocoding notice */}
      <div className="rounded-[1.25rem] bg-white p-5 shadow-soft flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">Geocoding Service</h2>
          <p className="mt-0.5 text-sm text-slate-500">Auto-geocode delivery addresses to coordinates. Click 🌐 on any row.</p>
        </div>
        <span className="text-xs text-slate-400">Powered by Nominatim</span>
      </div>

      {detailParcel && (
        <ParcelDetailModal parcel={detailParcel} onClose={() => setDetailParcel(null)} onSave={handleSave} />
      )}
    </div>
  );
}
