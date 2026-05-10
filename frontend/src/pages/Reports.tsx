import { useState, useEffect } from "react";
import { Download, BarChart as BarChartIcon } from "lucide-react";
import type { Report } from "../types";
import {
  ReportCard,
  ReportGenerator,
  EfficiencyReport,
  FuelAnalysisReport,
  UtilizationReport,
} from "../components/reports/ReportComponents";
import { SkeletonCard } from "../components/common";

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Simulated data load - replace with API call
    setLoading(false);
  }, []);

  const handleGenerateReport = async (
    type: string,
    filters: Record<string, any>
  ) => {
    setIsGenerating(true);

    try {
      // TODO: Replace with actual API call
      console.log("Generating report:", type, filters);

      // Example:
      // const newReport = await generateReport(type, filters);
      // setReports([newReport, ...reports]);
    } catch (error) {
      console.error("Failed to generate report:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = (reportId: number, format: "pdf" | "csv") => {
    console.log(`Exporting report ${reportId} as ${format}`);
    // TODO: Implement export functionality
  };

  const handleShare = (reportId: number) => {
    console.log(`Sharing report ${reportId}`);
    // TODO: Implement share functionality
  };

  if (loading) {
    return <SkeletonCard />;
  }

  // Sample data
  const sampleEfficiencyData = [
    { date: "2024-01-01", deliveries: 120, on_time: 110 },
    { date: "2024-01-02", deliveries: 145, on_time: 138 },
    { date: "2024-01-03", deliveries: 130, on_time: 125 },
    { date: "2024-01-04", deliveries: 160, on_time: 156 },
    { date: "2024-01-05", deliveries: 175, on_time: 168 },
    { date: "2024-01-06", deliveries: 168, on_time: 162 },
  ];

  const sampleFuelData = [
    { vehicle: "Truck A1", consumption: 45.5, cost: 1200 },
    { vehicle: "Van V2", consumption: 28.3, cost: 800 },
    { vehicle: "Bike B1", consumption: 8.2, cost: 200 },
    { vehicle: "Truck A2", consumption: 42.8, cost: 1100 },
    { vehicle: "Van V3", consumption: 30.1, cost: 850 },
  ];

  const sampleUtilizationData = [
    { name: "High (>80%)", value: 45, fill: "#10B981" },
    { name: "Medium (60-80%)", value: 35, fill: "#F59E0B" },
    { name: "Low (<60%)", value: 20, fill: "#EF4444" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Reports & Analytics
          </h1>

          <p className="mt-1 text-gray-600">
            Business intelligence and operational insights
          </p>
        </div>

        <button className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium">
          <Download size={16} />
          Export All
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Generator */}
        <div className="lg:col-span-1">
          <ReportGenerator
            reportTypes={[
              { value: "efficiency", label: "Efficiency" },
              { value: "fuel", label: "Fuel Analysis" },
              { value: "utilization", label: "Utilization" },
              { value: "performance", label: "Performance" },
            ]}
            onGenerate={handleGenerateReport}
            isLoading={isGenerating}
          />
        </div>

        {/* Generated Reports */}
        <div className="lg:col-span-2 space-y-6">
          {reports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  onExport={handleExport}
                  onShare={handleShare}
                />
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-lg border-2 border-dashed border-gray-200 text-center bg-gray-50">
              <BarChartIcon
                size={40}
                className="mx-auto text-gray-300 mb-4"
              />

              <p className="text-gray-600 font-medium">
                No reports yet. Generate one to get started!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Dashboard */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Analytics Dashboard
        </h2>

        <div className="grid grid-cols-1 gap-6">
          {/* Efficiency */}
          <EfficiencyReport data={sampleEfficiencyData} />

          {/* Fuel + Utilization */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FuelAnalysisReport data={sampleFuelData} />

            <UtilizationReport data={sampleUtilizationData} />
          </div>
        </div>
      </div>
    </div>
  );
}