import React from 'react';
import { Report } from '../../types';
import { Download, Share2, Filter, BarChart3 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ReportCardProps {
  report: Report;
  onExport: (reportId: number, format: 'pdf' | 'csv') => void;
  onShare: (reportId: number) => void;
}

export const ReportCard: React.FC<ReportCardProps> = ({ report, onExport, onShare }) => {
  const reportTypeIcons = {
    efficiency: '⚡',
    fuel: '⛽',
    utilization: '📊',
    performance: '🎯',
  };

  return (
    <div className="bg-white rounded-lg border p-6 hover:shadow-lg transition">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{reportTypeIcons[report.type as keyof typeof reportTypeIcons]}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{report.title}</h3>
            <p className="text-xs text-gray-600 mt-1">
              Generated: {new Date(report.generated_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 capitalize">
          {report.type}
        </span>
      </div>

      {/* Key Metrics */}
      {report.metrics && (
        <div className="mb-4 grid grid-cols-2 gap-2">
          {Object.entries(report.metrics).slice(0, 4).map(([key, value]) => (
            <div key={key} className="p-2 rounded bg-gray-50 border">
              <p className="text-xs text-gray-600 capitalize">{key.replace('_', ' ')}</p>
              <p className="text-sm font-bold text-gray-900 mt-1">
                {typeof value === 'number' ? value.toFixed(2) : value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onExport(report.id, 'pdf')}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border rounded hover:bg-gray-50 transition text-sm font-medium text-gray-700"
        >
          <Download size={16} /> PDF
        </button>
        <button
          onClick={() => onExport(report.id, 'csv')}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border rounded hover:bg-gray-50 transition text-sm font-medium text-gray-700"
        >
          <Download size={16} /> CSV
        </button>
        <button
          onClick={() => onShare(report.id)}
          className="px-3 py-2 border rounded hover:bg-gray-50 transition"
        >
          <Share2 size={16} className="text-gray-700" />
        </button>
      </div>
    </div>
  );
};

interface EfficiencyReportProps {
  data: Array<{ date: string; deliveries: number; on_time: number }>;
}

export const EfficiencyReport: React.FC<EfficiencyReportProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Delivery Efficiency Trend</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="deliveries" stroke="#3B82F6" strokeWidth={2} name="Total Deliveries" />
          <Line type="monotone" dataKey="on_time" stroke="#10B981" strokeWidth={2} name="On-Time Deliveries" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

interface FuelAnalysisProps {
  data: Array<{ vehicle: string; consumption: number; cost: number }>;
}

export const FuelAnalysisReport: React.FC<FuelAnalysisProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Fuel Consumption Analysis</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="vehicle" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="consumption" fill="#F59E0B" name="Fuel Used (L)" />
          <Bar dataKey="cost" fill="#EF4444" name="Cost (LKR)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

interface UtilizationReportProps {
  data: { name: string; value: number; fill: string }[];
}

export const UtilizationReport: React.FC<UtilizationReportProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Vehicle Utilization Distribution</h3>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}%`}
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value}%`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

interface ReportGeneratorProps {
  reportTypes: Array<{ value: string; label: string }>;
  onGenerate: (type: string, filters: Record<string, any>) => void;
  isLoading?: boolean;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  reportTypes,
  onGenerate,
  isLoading,
}) => {
  const [selectedType, setSelectedType] = React.useState(reportTypes[0]?.value || 'efficiency');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [vehicleIds, setVehicleIds] = React.useState<number[]>([]);

  const handleGenerate = () => {
    onGenerate(selectedType, {
      dateFrom,
      dateTo,
      vehicleIds: vehicleIds.length > 0 ? vehicleIds : undefined,
    });
  };

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate New Report</h3>

      <div className="space-y-4">
        {/* Report Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
          <div className="grid grid-cols-2 gap-2">
            {reportTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedType(type.value)}
                className={`px-4 py-2 rounded-lg border font-medium text-sm transition ${
                  selectedType === type.value
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!dateFrom || !dateTo || isLoading}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-semibold flex items-center justify-center gap-2"
        >
          <BarChart3 size={18} /> Generate Report
        </button>
      </div>
    </div>
  );
};
