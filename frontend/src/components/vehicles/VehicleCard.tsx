import React from 'react';
import { Edit2, Trash2, AlertCircle, TrendingUp } from 'lucide-react';
import { Vehicle } from '../../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (id: number) => void;
  onMaintenance?: (id: number) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  onEdit,
  onDelete,
  onMaintenance,
}) => {
  const statusColors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    maintenance: 'bg-orange-100 text-orange-800',
  };

  const maintenanceColors = {
    operational: 'bg-green-50 border-green-200',
    due_soon: 'bg-yellow-50 border-yellow-200',
    scheduled: 'bg-orange-50 border-orange-200',
    in_progress: 'bg-red-50 border-red-200',
  };

  return (
    <div className="bg-white border rounded-lg p-4 hover:shadow-lg transition">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{vehicle.name}</h3>
          <p className="text-sm text-gray-600">{vehicle.license_plate}</p>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[vehicle.status]}`}>
          {vehicle.status}
        </span>
      </div>

      {/* Key Details */}
      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-gray-600">Type</p>
          <p className="font-semibold text-gray-900">{vehicle.type}</p>
        </div>
        <div>
          <p className="text-gray-600">Capacity</p>
          <p className="font-semibold text-gray-900">{vehicle.capacity_kg} kg</p>
        </div>
        {vehicle.fuel_level_percent !== undefined && (
          <div>
            <p className="text-gray-600">Fuel</p>
            <p className="font-semibold text-gray-900">{vehicle.fuel_level_percent}%</p>
          </div>
        )}
        {vehicle.utilization_percent !== undefined && (
          <div>
            <p className="text-gray-600">Utilization</p>
            <p className="font-semibold text-gray-900">{vehicle.utilization_percent}%</p>
          </div>
        )}
      </div>

      {/* Maintenance Status */}
      {vehicle.maintenance_status && (
        <div className={`border rounded p-2 mb-4 text-xs ${maintenanceColors[vehicle.maintenance_status]}`}>
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>Maintenance: {vehicle.maintenance_status.replace('_', ' ')}</span>
          </div>
        </div>
      )}

      {/* Driver Info */}
      {vehicle.driver_name && (
        <div className="bg-gray-50 rounded p-2 mb-4 text-sm">
          <p className="text-gray-600">Driver</p>
          <p className="font-semibold text-gray-900">{vehicle.driver_name}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onEdit(vehicle)}
          className="flex-1 px-3 py-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition text-sm font-medium flex items-center justify-center gap-2"
        >
          <Edit2 size={16} /> Edit
        </button>
        {vehicle.maintenance_status !== 'operational' && onMaintenance && (
          <button
            onClick={() => onMaintenance(vehicle.id)}
            className="px-3 py-2 bg-orange-100 text-orange-600 rounded hover:bg-orange-200 transition text-sm font-medium"
          >
            <AlertCircle size={16} />
          </button>
        )}
        <button
          onClick={() => onDelete(vehicle.id)}
          className="px-3 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition text-sm font-medium flex items-center justify-center gap-2"
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>
    </div>
  );
};

interface VehicleListProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (id: number) => void;
  isLoading?: boolean;
}

export const VehicleList: React.FC<VehicleListProps> = ({
  vehicles,
  onEdit,
  onDelete,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-gray-200 rounded-lg h-64 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {vehicles.map((vehicle) => (
        <VehicleCard
          key={vehicle.id}
          vehicle={vehicle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
