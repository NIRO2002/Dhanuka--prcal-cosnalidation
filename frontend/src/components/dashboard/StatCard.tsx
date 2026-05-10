interface StatCardProps {
  title: string;
  value: string;
  change: string;
  accent: string;
}

function StatCard({ title, value, change, accent }: StatCardProps) {
  return (
    <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
      <p className="text-sm text-slate-500">{title}</p>
      <div className="mt-3 flex items-end justify-between gap-4">
        <div>
          <p className="text-3xl font-semibold text-slate-950">{value}</p>
          <p className={`mt-2 text-sm font-medium ${accent}`}>{change}</p>
        </div>
      </div>
    </div>
  );
}

export default StatCard;
