import React from 'react';
import { LoadPlan, Parcel } from '../../types';
import { AlertTriangle, CheckCircle, Package } from 'lucide-react';

interface LoadPlan3DVisualizerProps {
  loadPlan: LoadPlan;
  parcels: Parcel[];
}

export const LoadPlan3DVisualizer: React.FC<LoadPlan3DVisualizerProps> = ({
  loadPlan,
  parcels,
}) => {
  const capacityPercent = loadPlan.capacity_used_percent;
  const isOverload = loadPlan.overload_warning;

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Load Visualization</h3>

      {/* 3D Box Representation */}
      <div className="mb-6">
        <div className="relative bg-gradient-to-b from-gray-100 to-gray-200 rounded-lg p-8 min-h-64 flex items-end justify-center">
          {/* Visual representation of vehicle capacity */}
          <div className="w-full h-48 bg-gray-300 rounded-lg relative overflow-hidden shadow-inner">
            {/* Fill level */}
            <div
              className={`absolute bottom-0 left-0 right-0 transition-all duration-300 ${
                isOverload ? 'bg-red-400' : capacityPercent > 80 ? 'bg-yellow-400' : 'bg-green-400'
              }`}
              style={{ height: `${Math.min(capacityPercent, 100)}%` }}
            >
              {/* Parcel blocks inside */}
              <div className="p-4 text-white text-sm font-bold flex items-center justify-center h-full">
                {capacityPercent.toFixed(1)}%
              </div>
            </div>

            {/* Overflow indicator */}
            {isOverload && (
              <div className="absolute top-0 left-0 right-0 bg-red-500 text-white text-xs p-2 text-center font-bold">
                ⚠️ OVERLOAD: {capacityPercent.toFixed(1)}% (Max: 100%)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Load Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-lg border bg-gray-50">
          <p className="text-xs text-gray-600 uppercase">Total Weight</p>
          <p className="text-2xl font-bold text-gray-900">{loadPlan.total_weight_kg} kg</p>
          <p className="text-xs text-gray-600 mt-1">/ {loadPlan.capacity_kg} kg</p>
        </div>
        <div className="p-4 rounded-lg border bg-gray-50">
          <p className="text-xs text-gray-600 uppercase">Parcels Loaded</p>
          <p className="text-2xl font-bold text-gray-900">{loadPlan.assigned_parcel_ids?.length || 0}</p>
          <p className="text-xs text-gray-600 mt-1">packages</p>
        </div>
        <div className="p-4 rounded-lg border bg-gray-50">
          <p className="text-xs text-gray-600 uppercase">Status</p>
          <p className={`text-sm font-bold mt-1 ${isOverload ? 'text-red-600' : 'text-green-600'}`}>
            {isOverload ? 'OVERLOAD' : 'OK'}
          </p>
        </div>
      </div>

      {/* Stack Violations */}
      {loadPlan.stack_violations && loadPlan.stack_violations.length > 0 && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-red-600 flex-shrink-0 mt-1" size={18} />
            <div>
              <p className="font-semibold text-red-900">Stacking Violations Detected</p>
              <ul className="mt-2 space-y-1">
                {loadPlan.stack_violations.map((violation, i) => (
                  <li key={i} className="text-sm text-red-800">
                    • {violation}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Loading Sequence */}
      {loadPlan.loading_sequence && loadPlan.loading_sequence.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Loading Sequence</h4>
          <div className="space-y-2">
            {loadPlan.loading_sequence.map((item, index) => (
              <div key={index} className="p-3 rounded-lg border flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Parcel {item.parcel_id}</p>
                  {item.loading_instruction && (
                    <p className="text-sm text-gray-600 mt-1">{item.loading_instruction}</p>
                  )}
                  {item.position && (
                    <p className="text-xs text-gray-500 mt-1">
                      Position: x={item.position.x}, y={item.position.y}, z={item.position.z}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface LoadOptimizationFormProps {
  vehicleCapacity: number;
  availableParcels: Parcel[];
  onOptimize: (parcelIds: number[]) => void;
  isLoading?: boolean;
}

export const LoadOptimizationForm: React.FC<LoadOptimizationFormProps> = ({
  vehicleCapacity,
  availableParcels,
  onOptimize,
  isLoading,
}) => {
  const [selectedParcels, setSelectedParcels] = React.useState<number[]>([]);

  const totalWeight = selectedParcels.reduce((sum, id) => {
    const parcel = availableParcels.find((p) => p.id === id);
    return sum + (parcel?.weight_kg || 0);
  }, 0);

  const canAddMore = totalWeight + availableParcels[0]?.weight_kg < vehicleCapacity;

  const handleOptimize = () => {
    onOptimize(selectedParcels);
  };

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Load Optimization</h3>

      {/* Available Parcels */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Available Parcels</h4>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {availableParcels.map((parcel) => {
            const isSelected = selectedParcels.includes(parcel.id);
            const wouldOverload = totalWeight + parcel.weight_kg > vehicleCapacity;

            return (
              <label
                key={parcel.id}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                  isSelected
                    ? 'border-blue-300 bg-blue-50'
                    : wouldOverload
                    ? 'border-red-200 bg-red-50 opacity-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      if (!wouldOverload) {
                        setSelectedParcels([...selectedParcels, parcel.id]);
                      }
                    } else {
                      setSelectedParcels(selectedParcels.filter((id) => id !== parcel.id));
                    }
                  }}
                  disabled={wouldOverload && !isSelected}
                  className="w-4 h-4"
                />
                <Package size={16} className="flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{parcel.tracking_number}</p>
                  <p className="text-xs text-gray-600">{parcel.recipient_name}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{parcel.weight_kg} kg</p>
                  {parcel.priority && (
                    <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 capitalize">
                      {parcel.priority}
                    </span>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Load Summary */}
      <div className="mb-6 p-4 rounded-lg bg-gray-50 border">
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium text-gray-900">Current Load</span>
          <span className="text-2xl font-bold text-gray-900">
            {totalWeight} / {vehicleCapacity} kg
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              totalWeight > vehicleCapacity ? 'bg-red-500' : totalWeight > vehicleCapacity * 0.8 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min((totalWeight / vehicleCapacity) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-600 mt-2">
          {Math.round((totalWeight / vehicleCapacity) * 100)}% capacity used
        </p>
      </div>

      {/* Optimize Button */}
      <button
        onClick={handleOptimize}
        disabled={selectedParcels.length === 0 || isLoading}
        className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-semibold"
      >
        {isLoading ? 'Optimizing Load...' : 'Optimize & Generate Load Plan'}
      </button>
    </div>
  );
};
