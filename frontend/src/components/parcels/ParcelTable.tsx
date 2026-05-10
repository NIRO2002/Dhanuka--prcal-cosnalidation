import React from 'react';
import { Edit2, Trash2, Package, AlertTriangle } from 'lucide-react';
import { Parcel } from '../../types';

interface ParcelTableProps {
  parcels: Parcel[];
  onEdit: (parcel: Parcel) => void;
  onDelete: (id: number) => void;
  isLoading?: boolean;
}

const statusColors = {
  pending: 'bg-gray-100 text-gray-800',
  in_transit: 'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
};

const priorityColors = {
  low: 'bg-green-50 border-green-200',
  medium: 'bg-yellow-50 border-yellow-200',
  high: 'bg-orange-50 border-orange-200',
  urgent: 'bg-red-50 border-red-200',
};

const fragilityIcons = {
  none: '✓',
  fragile: '⚠',
  very_fragile: '🔴',
};

export const ParcelTable: React.FC<ParcelTableProps> = ({
  parcels,
  onEdit,
  onDelete,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-gray-200 rounded h-16 animate-pulse" />
        ))}
      </div>
    );
  }

  if (parcels.length === 0) {
    return (
      <div className="text-center py-12">
        <Package size={48} className="mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">No parcels found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Tracking</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Recipient</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Weight</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Priority</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Fragile</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {parcels.map((parcel) => (
              <tr key={parcel.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-mono text-gray-900">
                  {parcel.tracking_number}
                </td>
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{parcel.recipient_name}</p>
                    <p className="text-xs text-gray-600">{parcel.recipient_address}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{parcel.weight_kg} kg</td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-block px-3 py-1 rounded text-xs font-medium border ${priorityColors[parcel.priority || 'medium']}`}
                  >
                    {parcel.priority}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded text-xs font-medium ${statusColors[parcel.status]}`}>
                    {parcel.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4 text-center text-sm">
                  {parcel.fragility === 'very_fragile' ? (
                    <span title="Very Fragile" className="text-red-600 font-bold">
                      ◆
                    </span>
                  ) : parcel.fragility === 'fragile' ? (
                    <span title="Fragile" className="text-yellow-600 font-bold">
                      ◇
                    </span>
                  ) : (
                    <span className="text-green-600">✓</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(parcel)}
                      className="p-2 hover:bg-blue-100 rounded transition text-blue-600"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(parcel.id)}
                      className="p-2 hover:bg-red-100 rounded transition text-red-600"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
