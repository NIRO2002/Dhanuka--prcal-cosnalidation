import { useEffect, useState, useMemo } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from "react-leaflet";
import { Navigation, Map as MapIcon, List, Save, Zap, Gpu, Plus, Trash2, GripVertical, Fuel, Clock, MapPin } from "lucide-react";
import { getRoutes, createRoute, updateRoute, getParcels, getVehicles } from "../services/api";
import type { RouteItem, RouteStop, Parcel, Vehicle } from "../types";
import L from "leaflet";

// Fix leaflet icon issue
import "leaflet/dist/leaflet.css";
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const NUMBER_ICONS = (n: number) => L.divIcon({
  className: "custom-div-icon",
  html: `<div style="background-color: #1D4ED8; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">${n}</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function RoutePlanning() {
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<RouteItem | null>(null);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    try {
      const [r, p, v] = await Promise.all([getRoutes(), getParcels(), getVehicles()]);
      setRoutes(r);
      setParcels(p.filter(item => item.status === "pending"));
      setVehicles(v.filter(item => item.status === "active"));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination || !selectedRoute || !selectedRoute.stops) return;

    const stops = Array.from(selectedRoute.stops);
    const [reorderedItem] = stops.splice(result.source.index, 1);
    stops.splice(result.destination.index, 0, reorderedItem);

    // Update sequences
    const updatedStops = stops.map((s, i) => ({ ...s, sequence: i + 1 }));
    setSelectedRoute({ ...selectedRoute, stops: updatedStops });
  };

  const handleSaveRoute = async () => {
    if (!selectedRoute) return;
    setIsSaving(true);
    try {
      await updateRoute(selectedRoute.id, selectedRoute);
      setRoutes(routes.map(r => r.id === selectedRoute.id ? selectedRoute : r));
      alert("Route saved successfully!");
    } catch (e) {
      alert("Failed to save route");
    } finally {
      setIsSaving(false);
    }
  };

  const polylinePositions = useMemo(() => {
    return selectedRoute?.stops?.map(s => [s.lat, s.lng] as [number, number]) || [];
  }, [selectedRoute]);

  if (loading) return <div className="p-8 text-center animate-pulse">Loading route data...</div>;

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Route Planning</h1>
          <p className="mt-1 text-slate-500">Design and optimize delivery sequences</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">
            <Plus size={16} /> New Route
          </button>
          <button onClick={handleSaveRoute} disabled={!selectedRoute || isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
            <Save size={16} /> {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 overflow-hidden xl:grid-cols-[380px_1fr]">
        {/* Left Sidebar: Route List & Reordering */}
        <div className="flex flex-col gap-4 overflow-hidden pr-2">
          <div className="rounded-[1.25rem] bg-white p-4 shadow-soft">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Navigation size={16} className="text-primary" /> Active Routes
            </h2>
            <div className="space-y-2 max-h-[180px] overflow-y-auto">
              {routes.map(r => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRoute(r)}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    selectedRoute?.id === r.id ? "border-primary bg-blue-50 ring-1 ring-primary" : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-slate-900">{r.name}</p>
                    <span className="text-[10px] font-bold text-primary bg-blue-100 px-1.5 py-0.5 rounded uppercase">{r.status}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                    <span>{r.total_distance_km} km</span>
                    <span>•</span>
                    <span>{r.stops?.length || 0} stops</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 rounded-[1.25rem] bg-white p-4 shadow-soft overflow-hidden flex flex-col">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <List size={16} className="text-primary" /> Stop Sequence
            </h2>
            {selectedRoute ? (
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="stops">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="flex-1 overflow-y-auto space-y-2 pr-1">
                      {selectedRoute.stops?.map((stop, index) => (
                        <Draggable key={`${stop.parcel_id}-${index}`} draggableId={`${stop.parcel_id}-${index}`} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="group relative flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm hover:border-primary/30"
                            >
                              <div {...provided.dragHandleProps} className="text-slate-300 hover:text-slate-500">
                                <GripVertical size={16} />
                              </div>
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500 group-hover:bg-primary group-hover:text-white">
                                {index + 1}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-slate-900">{stop.address}</p>
                                <div className="mt-0.5 flex gap-2 text-[10px] text-slate-400">
                                  <span>ETA: {stop.eta_arrive_min || "--"} min</span>
                                  <span>•</span>
                                  <span>Dist: {stop.distance_from_prev_km || "0"} km</span>
                                </div>
                              </div>
                              <button className="text-slate-300 opacity-0 hover:text-red-500 group-hover:opacity-100">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            ) : (
              <div className="flex flex-1 items-center justify-center text-center p-8">
                <p className="text-sm text-slate-400">Select a route to view and reorder stops</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Map & Stats */}
        <div className="flex flex-col gap-4 overflow-hidden pl-2">
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white p-4 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Fuel size={14} /> Est. Fuel Cost</div>
              <p className="mt-1 text-xl font-bold text-slate-900">LKR {selectedRoute?.estimated_fuel_cost || 0}</p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Clock size={14} /> Duration</div>
              <p className="mt-1 text-xl font-bold text-slate-900">{selectedRoute?.estimated_duration_min || 0} min</p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><MapPin size={14} /> Total Weight</div>
              <p className="mt-1 text-xl font-bold text-slate-900">{selectedRoute?.total_weight_kg || 0} kg</p>
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden rounded-[1.25rem] bg-white shadow-soft">
            <div className="absolute right-4 top-4 z-[1000] flex flex-col gap-2">
              <button className="rounded-xl bg-white p-2 shadow-lg hover:bg-slate-50 text-slate-700">
                <MapIcon size={18} />
              </button>
              <button className="rounded-xl bg-primary p-2 shadow-lg hover:bg-blue-700 text-white flex items-center gap-2 px-3">
                <Zap size={16} /> <span className="text-xs font-bold uppercase tracking-wider">Optimize</span>
              </button>
            </div>
            
            <MapContainer center={[7.8731, 80.7718]} zoom={7} className="h-full w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {selectedRoute?.stops?.map((stop, i) => (
                <Marker key={`${stop.parcel_id}-${i}`} position={[stop.lat, stop.lng]} icon={NUMBER_ICONS(i + 1)}>
                  <Tooltip direction="top" offset={[0, -10]}>
                    <p className="font-bold">Stop {i + 1}</p>
                    <p className="text-xs">{stop.address}</p>
                  </Tooltip>
                </Marker>
              ))}
              {polylinePositions.length > 1 && (
                <Polyline positions={polylinePositions} color="#1D4ED8" weight={3} dashArray="5, 10" opacity={0.6} />
              )}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
