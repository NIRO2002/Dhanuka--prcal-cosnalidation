import React from 'react';
import { TrendingUp, Fuel, Clock, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  trend?: { direction: 'up' | 'down'; percent: number };
  color: 'blue' | 'green' | 'orange' | 'red' | 'purple';
}

const colorConfig = {
  blue: 'bg-blue-50 text-blue-600 border-blue-200',
  green: 'bg-green-50 text-green-600 border-green-200',
  orange: 'bg-orange-50 text-orange-600 border-orange-200',
  red: 'bg-red-50 text-red-600 border-red-200',
  purple: 'bg-purple-50 text-purple-600 border-purple-200',
};

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  unit,
  icon,
  trend,
  color,
}) => (
  <div className={`${colorConfig[color]} border rounded-lg p-6 flex items-start justify-between`}>
    <div>
      <p className="text-sm font-medium opacity-75">{title}</p>
      <p className="text-3xl font-bold mt-2">
        {value}
        {unit && <span className="text-lg ml-1">{unit}</span>}
      </p>
      {trend && (
        <div className="flex items-center gap-1 mt-2 text-sm font-medium">
          {trend.direction === 'up' ? (
            <TrendingUp size={16} className="text-green-600" />
          ) : (
            <TrendingDown size={16} className="text-red-600" />
          )}
          <span>{trend.percent}% {trend.direction === 'up' ? 'increase' : 'decrease'}</span>
        </div>
      )}
    </div>
    <div className="text-4xl opacity-30">{icon}</div>
  </div>
);

interface DashboardHeaderProps {
  onRefresh: () => void;
  onExport: () => void;
  onOptimizeFleet: () => void;
  isLoading?: boolean;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onRefresh,
  onExport,
  onOptimizeFleet,
  isLoading,
}) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Fleet Dashboard</h1>
      <p className="text-gray-600 mt-1">Real-time delivery operations overview</p>
    </div>
    <div className="flex gap-2">
      <button
        onClick={onRefresh}
        disabled={isLoading}
        className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition disabled:opacity-50"
      >
        {isLoading ? 'Refreshing...' : 'Refresh Live Data'}
      </button>
      <button
        onClick={onExport}
        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
      >
        Export Dashboard
      </button>
      <button
        onClick={onOptimizeFleet}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
      >
        Optimize Fleet
      </button>
    </div>
  </div>
);
