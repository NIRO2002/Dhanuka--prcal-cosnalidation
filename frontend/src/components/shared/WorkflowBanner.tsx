import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const STEPS = [
  { name: "Add Parcels", path: "/parcels" },
  { name: "Geocode", path: "/parcels" },
  { name: "Cluster", path: "/clustering" },
  { name: "Plan Routes", path: "/route-planning" },
  { name: "Assign Vehicles", path: "/load-optimization" },
  { name: "Optimize Load", path: "/load-optimization" },
  { name: "Dispatch", path: "/live-trips" },
  { name: "Track Live", path: "/live-trips" },
  { name: "Reports", path: "/reports" },
];

export function WorkflowBanner() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="mb-6 overflow-x-auto pb-2">
      <div className="flex items-center gap-0 min-w-max rounded-[1.25rem] bg-white shadow-soft px-6 py-4">
        {STEPS.map((step, i) => {
          const isActive = location.pathname === step.path;
          return (
            <React.Fragment key={step.name}>
              <button
                onClick={() => navigate(step.path)}
                className={`flex items-center gap-2 group transition-all ${
                  isActive ? "opacity-100 scale-105" : "opacity-60 hover:opacity-100"
                }`}
              >
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                    isActive
                      ? "bg-primary text-white shadow-lg shadow-primary/30"
                      : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                  }`}
                >
                  {i + 1}
                </div>
                <span
                  className={`text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  {step.name}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className="mx-4 h-px w-8 bg-slate-100" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
