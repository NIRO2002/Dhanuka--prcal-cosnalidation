import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface StatusDonutProps {
  data: { name: string; value: number; color: string }[];
}

function StatusDonut({ data }: StatusDonutProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-950">Delivery Status</h2>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="h-72 w-full lg:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={4}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3 lg:w-1/2">
          <div className="rounded-3xl bg-slate-50 p-5 text-center">
            <p className="text-sm text-slate-500">Total deliveries</p>
            <p className="mt-2 text-4xl font-semibold text-slate-950">{total}</p>
          </div>
          <div className="grid gap-3">
            {data.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-medium text-slate-700">{item.name}</span>
                </div>
                <span className="text-slate-600">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatusDonut;
