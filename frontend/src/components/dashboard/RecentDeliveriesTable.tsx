import type { Parcel } from "../../types";
import { statusBadge, formatDateTime } from "../../utils";

interface RecentDeliveriesTableProps {
  deliveries: Parcel[];
}

function RecentDeliveriesTable({ deliveries }: RecentDeliveriesTableProps) {
  return (
    <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-950">Recent Deliveries</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">ETA</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {deliveries.map((parcel) => (
              <tr key={parcel.id} className="hover:bg-slate-50">
                <td className="px-4 py-4">{parcel.id}</td>
                <td className="px-4 py-4">{parcel.recipient_address}</td>
                <td className={`px-4 py-4 rounded-full ${statusBadge(parcel.status)}`}>{parcel.status.replaceAll("_", " ")}</td>
                <td className="px-4 py-4">{parcel.vehicle_id || "Unassigned"}</td>
                <td className="px-4 py-4">{formatDateTime(parcel.delivered_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentDeliveriesTable;
