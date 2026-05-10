function Settings() {
  return (
    <div className="rounded-[1.25rem] bg-white p-8 shadow-soft">
      <h2 className="text-lg font-semibold text-slate-950">Settings</h2>
      <p className="mt-3 text-sm text-slate-500">Configure FleetOpt options and environment preferences.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="font-semibold text-slate-900">General</h3>
          <p className="mt-2 text-sm text-slate-600">Adjust app values or refresh data for your dashboard.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="font-semibold text-slate-900">API</h3>
          <p className="mt-2 text-sm text-slate-600">VITE_API_URL and backend configuration are loaded from environment variables.</p>
        </div>
      </div>
    </div>
  );
}

export default Settings;
