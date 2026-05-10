import { useMemo } from "react";
import { Route, Routes, useLocation, Navigate } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import TopBar from "./components/layout/TopBar";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import Parcels from "./pages/Parcels";
import RoutePlanning from "./pages/RoutePlanning";
import Clustering from "./pages/Clustering";
import LoadOptimization from "./pages/LoadOptimization";
import LiveTrips from "./pages/LiveTrips";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

const pageTitleMap: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Delivery Dashboard", subtitle: "Live route insights and vehicle performance" },
  "/vehicles": { title: "Vehicles", subtitle: "Manage fleet availability and status" },
  "/parcels": { title: "Parcels", subtitle: "Track shipments and delivery addresses" },
  "/route-planning": { title: "Route Planning", subtitle: "Visualize routes and optimize stops" },
  "/clustering": { title: "Clustering", subtitle: "Group parcels by proximity" },
  "/load-optimization": { title: "Load Optimization", subtitle: "Balance shipment weight across vehicles" },
  "/live-trips": { title: "Live Trips", subtitle: "Monitor active deliveries in real time" },
  "/alerts": { title: "Alerts", subtitle: "Review operational notifications" },
  "/reports": { title: "Reports", subtitle: "Delivery trends and performance summaries" },
  "/settings": { title: "Settings", subtitle: "Application preferences and environment" },
};

function App() {
  const location = useLocation();
  const pageInfo = useMemo(
    () => pageTitleMap[location.pathname] ?? { title: "FleetOpt", subtitle: "Delivery optimization platform" },
    [location.pathname]
  );

  return (
    <div className="min-h-screen bg-background text-slate-900">
      <div className="lg:flex">
        <Sidebar />
        <div className="flex-1 min-h-screen">
          <TopBar title={pageInfo.title} subtitle={pageInfo.subtitle} />
          <main className="px-4 pb-8 pt-6 lg:px-8">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/parcels" element={<Parcels />} />
              <Route path="/route-planning" element={<RoutePlanning />} />
              <Route path="/clustering" element={<Clustering />} />
              <Route path="/load-optimization" element={<LoadOptimization />} />
              <Route path="/live-trips" element={<LiveTrips />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<div>Page not found</div>} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
