import React, { useState } from 'react';
import { RouteItem, RouteStop } from '../../types';
import { Clock, MapPin, Fuel, AlertTriangle } from 'lucide-react';

interface RouteStopListProps {
  stops: RouteStop[];
  onReorder?: (from: number, to: number) => void;
}

export const RouteStopList: React.FC<RouteStopListProps> = ({ stops, onReorder }) => {
  const [draggingFrom, setDraggingFrom] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggingFrom(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (toIndex: number) => {
    if (draggingFrom !== null && onReorder) {
      onReorder(draggingFrom, toIndex);
    }
    setDraggingFrom(null);
  };

  return (
    <div className="bg-white rounded-lg border space-y-2">
      <div className="p-4 border-b bg-gray-50">
        <h3 className="font-semibold text-gray-900">Route Sequence</h3>
        <p className="text-sm text-gray-600">Total stops: {stops.length}</p>
      </div>

      <div className="space-y-1 p-4">
        {stops.map((stop, index) => (
          <div
            key={stop.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(index)}
            className={`p-3 rounded-lg border flex items-start gap-3 transition ${
              draggingFrom === index ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              {index + 1}
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900">{stop.address}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-600">
                <span className="flex items-center gap-1">
                  <MapPin size={14} /> {stop.distance_from_prev_km?.toFixed(1) || 0} km
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} /> ETA: {stop.eta_arrive_min} min
                </span>
              </div>
            </div>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              stop.status === 'visited' ? 'bg-green-100 text-green-700' :
              stop.status === 'skipped' ? 'bg-gray-100 text-gray-700' :
              'bg-yellow-100 text-yellow-700'
            }`}>
              {stop.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface RouteSummaryProps {
  route: RouteItem;
}

export const RouteSummary: React.FC<RouteSummaryProps> = ({ route }) => {
  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{route.name}</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <p className="text-sm text-gray-600">Vehicle</p>
          <p className="text-lg font-semibold text-gray-900">{route.vehicle_name || `Vehicle ${route.vehicle_id}`}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Distance</p>
          <div className="flex items-center gap-1 text-lg font-semibold text-gray-900">
            <MapPin size={18} /> {route.total_distance_km} km
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-600">Duration</p>
          <div className="flex items-center gap-1 text-lg font-semibold text-gray-900">
            <Clock size={18} /> {Math.floor(route.estimated_duration_min / 60)}h {route.estimated_duration_min % 60}m
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-600">Fuel Cost</p>
          <div className="flex items-center gap-1 text-lg font-semibold text-gray-900">
            <Fuel size={18} /> LKR {route.estimated_fuel_cost || 0}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600">Total Stops</p>
            <p className="text-2xl font-bold text-gray-900">{route.total_stops}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Weight</p>
            <p className="text-2xl font-bold text-gray-900">{route.total_weight_kg || 0} kg</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <span className={`inline-block px-3 py-1 rounded text-sm font-medium ${
              route.status === 'active' ? 'bg-blue-100 text-blue-700' :
              route.status === 'completed' ? 'bg-green-100 text-green-700' :
              route.status === 'failed' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {route.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RouteOptimizationPanelProps {
  route: RouteItem;
  onOptimize: (algorithmType: 'nearest' | 'tsp' | 'nearest_insertion') => void;
  isLoading?: boolean;
}

export const RouteOptimizationPanel: React.FC<RouteOptimizationPanelProps> = ({
  route,
  onOptimize,
  isLoading,
}) => {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<'nearest' | 'tsp' | 'nearest_insertion'>('nearest');

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Route Optimization</h3>

      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Select an optimization algorithm to improve the route sequence and reduce travel distance.
        </p>

        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              value="nearest"
              checked={selectedAlgorithm === 'nearest'}
              onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              className="w-4 h-4"
            />
            <div>
              <p className="font-medium text-gray-900">Nearest Neighbor</p>
              <p className="text-xs text-gray-600">Fast greedy algorithm. Good for small routes.</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              value="tsp"
              checked={selectedAlgorithm === 'tsp'}
              onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              className="w-4 h-4"
            />
            <div>
              <p className="font-medium text-gray-900">Traveling Salesman (TSP)</p>
              <p className="text-xs text-gray-600">Optimal solution. Better for routes < 15 stops.</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              value="nearest_insertion"
              checked={selectedAlgorithm === 'nearest_insertion'}
              onChange={(e) => setSelectedAlgorithm(e.target.value as any)}
              className="w-4 h-4"
            />
            <div>
              <p className="font-medium text-gray-900">Nearest Insertion</p>
              <p className="text-xs text-gray-600">Balanced approach. Good for most routes.</p>
            </div>
          </label>
        </div>

        <button
          onClick={() => onOptimize(selectedAlgorithm)}
          disabled={isLoading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-medium"
        >
          {isLoading ? 'Optimizing...' : 'Run Optimization'}
        </button>
      </div>
    </div>
  );
};
