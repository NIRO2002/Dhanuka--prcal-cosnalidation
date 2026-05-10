import React from 'react';
import { AlertTriangle, CheckCircle, Clock, XCircle } from 'lucide-react';

interface StatusOverviewProps {
  activeRoutes: number;
  activeVehicles: number;
  deliveredToday: number;
  pendingDeliveries: number;
  delayedDeliveries: number;
}

export const StatusOverview: React.FC<StatusOverviewProps> = ({
  activeRoutes,
  activeVehicles,
  deliveredToday,
  pendingDeliveries,
  delayedDeliveries,
}) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    <div className="bg-white rounded-lg p-4 border">
      <p className="text-sm text-gray-600 font-medium">Active Routes</p>
      <p className="text-2xl font-bold text-blue-600 mt-2">{activeRoutes}</p>
      <p className="text-xs text-gray-500 mt-1">In progress</p>
    </div>

    <div className="bg-white rounded-lg p-4 border">
      <p className="text-sm text-gray-600 font-medium">Active Vehicles</p>
      <p className="text-2xl font-bold text-green-600 mt-2">{activeVehicles}</p>
      <p className="text-xs text-gray-500 mt-1">On delivery</p>
    </div>

    <div className="bg-white rounded-lg p-4 border">
      <p className="text-sm text-gray-600 font-medium">Delivered Today</p>
      <p className="text-2xl font-bold text-green-600 mt-2">{deliveredToday}</p>
      <p className="text-xs text-gray-500 mt-1">Completed deliveries</p>
    </div>

    <div className="bg-white rounded-lg p-4 border">
      <p className="text-sm text-gray-600 font-medium">Pending</p>
      <p className="text-2xl font-bold text-orange-600 mt-2">{pendingDeliveries}</p>
      <p className="text-xs text-gray-500 mt-1">Awaiting dispatch</p>
    </div>
  </div>
);

interface DeliveryStatusBreakdownProps {
  data: Array<{ status: string; count: number; color: string }>;
}

export const DeliveryStatusBreakdown: React.FC<DeliveryStatusBreakdownProps> = ({ data }) => (
  <div className="bg-white rounded-lg p-6 border">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Status Breakdown</h3>
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.status}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">{item.status}</span>
            <span className="text-sm font-semibold text-gray-900">{item.count}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${item.color}`}
              style={{ width: `${(item.count / data.reduce((sum, d) => sum + d.count, 0)) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  </div>
);

interface AlertsSummaryProps {
  alerts: Array<{ id: number; message: string; type: 'warning' | 'error'; severity: 'low' | 'medium' | 'high' | 'critical' }>;
  onViewAll: () => void;
}

export const AlertsSummary: React.FC<AlertsSummaryProps> = ({ alerts, onViewAll }) => (
  <div className="bg-white rounded-lg p-6 border">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
      <button
        onClick={onViewAll}
        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        View All
      </button>
    </div>

    {alerts.length === 0 ? (
      <p className="text-gray-600 text-sm">All systems operating normally</p>
    ) : (
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`flex items-start gap-3 p-3 rounded-lg ${
              alert.severity === 'critical'
                ? 'bg-red-50 border border-red-200'
                : alert.severity === 'high'
                ? 'bg-orange-50 border border-orange-200'
                : 'bg-yellow-50 border border-yellow-200'
            }`}
          >
            <AlertTriangle
              size={18}
              className={
                alert.severity === 'critical'
                  ? 'text-red-600'
                  : alert.severity === 'high'
                  ? 'text-orange-600'
                  : 'text-yellow-600'
              }
            />
            <p className="text-sm text-gray-700">{alert.message}</p>
          </div>
        ))}
      </div>
    )}
  </div>
);
