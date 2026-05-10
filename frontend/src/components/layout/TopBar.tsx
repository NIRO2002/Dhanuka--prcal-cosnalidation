import { Bell, HelpCircle, Settings2 } from "lucide-react";

interface TopBarProps {
  title: string;
  subtitle: string;
}

function TopBar({ title, subtitle }: TopBarProps) {
  return (
    <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md lg:px-8">
      <div className="mx-auto flex flex-col gap-4 px-4 py-5 lg:flex-row lg:items-center lg:justify-between lg:px-0">
        <div>
          <h1 className="text-2xl font-semibold text-slate-950">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Last 7 days
          </div>
          <button className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700 hover:bg-slate-200">
            <Bell size={16} /> Notifications
          </button>
          <button className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700 hover:bg-slate-200">
            <HelpCircle size={16} /> Help
          </button>
          <button className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700 hover:bg-slate-200">
            <Settings2 size={16} /> Settings
          </button>
        </div>
      </div>
    </div>
  );
}

export default TopBar;
