import { useEffect, useMemo, useState } from "react";
import { Bell, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { getAlerts, markAlertRead } from "../services/api";
import type { AlertItem } from "../types";

function Alerts() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    getAlerts().then(setAlerts).catch(console.error);
  }, []);

  const visible = useMemo(() => {
    if (filter === "unread") return alerts.filter((item) => !item.is_read);
    if (filter === "read") return alerts.filter((item) => item.is_read);
    return alerts;
  }, [alerts, filter]);

  async function handleMarkRead(alertId: number) {
    const updated = await markAlertRead(alertId);
    setAlerts((current) => current.map((item) => (item.id === alertId ? updated : item)));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Alerts</h2>
            <p className="text-sm text-slate-500">Manage notifications for delivery operations.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-slate-100 p-2">
            {[
              { key: "all", label: "All" },
              { key: "unread", label: "Unread" },
              { key: "read", label: "Read" },
            ].map((tab) => (
              <button key={tab.key} onClick={() => setFilter(tab.key)} className={`rounded-2xl px-4 py-2 text-sm font-semibold ${filter === tab.key ? "bg-white text-slate-950 shadow-sm" : "text-slate-600"}`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          {visible.map((alert) => (
            <div key={alert.id} className="rounded-3xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="rounded-2xl bg-slate-100 p-3 text-slate-600">
                    {alert.type === "error" ? <AlertTriangle size={20} /> : alert.type === "warning" ? <Bell size={20} /> : alert.type === "success" ? <CheckCircle2 size={20} /> : <Info size={20} />}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">{alert.title}</h3>
                    <p className="text-sm text-slate-500">{alert.message}</p>
                  </div>
                </div>
                <button onClick={() => handleMarkRead(alert.id)} disabled={alert.is_read} className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300">
                  {alert.is_read ? "Read" : "Mark as read"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Alerts;
