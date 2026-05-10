import { useEffect, useState, useMemo } from "react";
import { Package, Truck, Weight, Zap } from "lucide-react";
import { loadOptimization, getVehicles, getParcels } from "../services/api";
import type { LoadPlan, Vehicle, Parcel } from "../types";
import { LoadPlan3DVisualizer, LoadOptimizationForm } from "../components/load-optimization/LoadComponents";
import { SkeletonCard } from "../components/common";

export default function LoadOptimization() {
  const [plans, setPlans] = useState<LoadPlan[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);

  const selectedPlan = useMemo(() => 
    plans.find(p => p.vehicle_id === selectedVehicleId) || plans[0], 
    [plans, selectedVehicleId]
  );

  const loadData = async () => {
    try {
      const [vehiclesData, parcelsData] = await Promise.all([
        getVehicles(),
        getParcels(),
      ]);
      setVehicles(vehiclesData);
      setParcels(parcelsData);
      setSelectedVehicleId(vehiclesData[0]?.id || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const runOptimization = async () => {
    if (!selectedVehicleId) return;
    
    setIsOptimizing(true);
    try {
      const data = await loadOptimization();
      setPlans(data.assignments);
    } catch (e) {
      console.error(e);
      alert("Load optimization failed");
    } finally {
      setIsOptimizing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const totalAssigned = useMemo(() => {
    return plans.reduce((acc, plan) => acc + (plan.assigned_parcel_ids?.length || 0), 0);
  }, [plans]);

  const totalWeight = useMemo(() => {
    return plans.reduce((acc, plan) => acc + plan.total_weight_kg, 0);
  }, [plans]);

  if (loading) return <SkeletonCard />;

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Load Optimization</h1>
          <p className="mt-1 text-gray-600">Optimize cargo distribution across vehicles</p>
        </div>
        <button
          onClick={runOptimization}
          disabled={isOptimizing}
          className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-semibold"
        >
          <Zap size={16} className={isOptimizing ? "animate-spin" : ""} />
          {isOptimizing ? "Optimizing..." : "Run Optimization"}
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-gray-600 uppercase">Total Assigned</p>
            <Package size={16} className="text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalAssigned} <span className="text-sm font-medium text-gray-400">parcels</span></p>
        </div>
        <div className="bg-white rounded-lg border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-gray-600 uppercase">Total Weight</p>
            <Weight size={16} className="text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalWeight.toFixed(1)} <span className="text-sm font-medium text-gray-400">kg</span></p>
        </div>
        <div className="bg-white rounded-lg border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-gray-600 uppercase">Fleet Efficiency</p>
            <Zap size={16} className="text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">92.4% <span className="text-sm font-medium text-gray-400">optimal</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicle Selection */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Select Vehicle</h2>
          <div className="space-y-3">
            {vehicles.map((vehicle) => {
              const plan = plans.find(p => p.vehicle_id === vehicle.id);
              const utilization = plan ? plan.capacity_used_percent : 0;
              
              return (
                <button
                  key={vehicle.id}
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`w-full p-4 rounded-lg border text-left transition ${
                    selectedVehicleId === vehicle.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold text-gray-900">{vehicle.name}</p>
                      <p className="text-xs text-gray-600">{vehicle.license_plate}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-900">{utilization.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        utilization > 100 ? 'bg-red-500' : utilization > 80 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(utilization, 100)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Load Visualization and Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPlan ? (
            <>
              <LoadPlan3DVisualizer loadPlan={selectedPlan} parcels={parcels} />
              
              {/* Parcel List */}
              {selectedPlan.assigned_parcel_ids && selectedPlan.assigned_parcel_ids.length > 0 && (
                <div className="bg-white rounded-lg border p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    Loading Sequence ({selectedPlan.assigned_parcel_ids.length} parcels)
                  </h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedPlan.loading_sequence?.map((item, index) => {
                      const parcel = parcels.find(p => p.id === item.parcel_id);
                      return (
                        <div key={index} className="p-3 rounded-lg border flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{parcel?.tracking_number}</p>
                            <p className="text-sm text-gray-600">{parcel?.recipient_name}</p>
                            {item.loading_instruction && (
                              <p className="text-xs text-gray-500 mt-1">📝 {item.loading_instruction}</p>
                            )}
                          </div>
                          <div className="text-right text-sm">
                            <p className="font-bold text-gray-900">{parcel?.weight_kg} kg</p>
                            <p className="text-xs text-gray-600">{parcel?.priority || 'normal'}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="col-span-2 p-12 rounded-lg border-2 border-dashed border-gray-200 text-center">
              <Package size={40} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 font-medium">No load plan available. Run optimization first.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
