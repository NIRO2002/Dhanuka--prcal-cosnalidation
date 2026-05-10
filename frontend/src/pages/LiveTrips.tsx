import { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import { Radio, AlertTriangle } from "lucide-react";
import { WS_URL } from "../services/api";
import type { Trip } from "../types";
import L from "leaflet";

import {
  TripTrackingPanel,
  TripList,
  DeliveryProofCapture,
} from "../components/trips/TripComponents";

const VEHICLE_ICON = (color: string) =>
  L.divIcon({
    className: "custom-div-icon",
    html: `
      <div
        style="
          background-color:${color};
          width:32px;
          height:32px;
          border-radius:8px;
          display:flex;
          align-items:center;
          justify-content:center;
          color:white;
          border:3px solid white;
          box-shadow:0 4px 6px rgba(0,0,0,0.1);
        "
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
          <circle cx="7" cy="17" r="2"/>
          <path d="M9 17h6"/>
          <circle cx="17" cy="17" r="2"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

export default function LiveTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const [wsStatus, setWsStatus] = useState<
    "connecting" | "connected" | "error"
  >("connecting");

  const ws = useRef<WebSocket | null>(null);

  const connect = () => {
    setWsStatus("connecting");

    const socket = new WebSocket(`${WS_URL}/api/v1/ws/trips`);

    socket.onopen = () => {
      setWsStatus("connected");
      console.log("WebSocket Connected");
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      const tripData = data.data || data;

      setTrips(Array.isArray(tripData) ? tripData : [tripData]);

      if (selectedTrip) {
        const updated = tripData.find(
          (t: Trip) => t.id === selectedTrip.id
        );

        if (updated) {
          setSelectedTrip(updated);
        }
      } else if (tripData.length > 0) {
        setSelectedTrip(tripData[0]);
      }
    };

    socket.onerror = () => {
      setWsStatus("error");
      console.error("WebSocket error");
    };

    socket.onclose = () => {
      setWsStatus("error");

      setTimeout(connect, 3000);
    };

    ws.current = socket;
  };

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Live Trip Tracking
          </h1>

          <p className="mt-1 text-gray-600">
            Real-time vehicle tracking and delivery monitoring
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2">
          <div
            className={`h-3 w-3 rounded-full ${
              wsStatus === "connected"
                ? "bg-green-500 animate-pulse"
                : wsStatus === "connecting"
                ? "bg-yellow-500 animate-pulse"
                : "bg-red-500"
            }`}
          />

          <span className="text-sm font-medium text-gray-700">
            {wsStatus === "connected"
              ? "Live"
              : wsStatus === "connecting"
              ? "Connecting..."
              : "Disconnected"}
          </span>
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <TripList
            trips={trips}
            onSelectTrip={setSelectedTrip}
            selectedTripId={selectedTrip?.id}
          />
        </div>

        {/* Main Content */}
        <div className="space-y-6 lg:col-span-3">
          {selectedTrip ? (
            <>
              {/* Map */}
              <div className="relative h-96 overflow-hidden rounded-lg border bg-white shadow-sm">
                <MapContainer
                  center={[7.8731, 80.7718]}
                  zoom={10}
                  className="h-full w-full"
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                  {selectedTrip.vehicle_location && (
                    <Marker
                      position={[
                        selectedTrip.vehicle_location.lat,
                        selectedTrip.vehicle_location.lng,
                      ]}
                      icon={VEHICLE_ICON("#3B82F6")}
                    >
                      <Popup>
                        <div>
                          <p className="font-bold">
                            {selectedTrip.trip_code}
                          </p>

                          <p className="text-sm">
                            {selectedTrip.driver_name}
                          </p>
                        </div>
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>

              {/* Tracking */}
              <TripTrackingPanel trip={selectedTrip} />

              {/* Proof of Delivery */}
              {selectedTrip.status === "in_progress" && (
                <DeliveryProofCapture
                  tripCode={selectedTrip.trip_code}
                  recipientName={
                    (selectedTrip as any).current_address || "Next Stop"
                  }
                  onCapture={(imageUrl) => {
                    console.log("Photo captured:", imageUrl);

                    // TODO: upload to backend
                  }}
                />
              )}
            </>
          ) : trips.length > 0 ? (
            <div className="rounded-lg border-2 border-dashed border-gray-200 p-12 text-center">
              <AlertTriangle
                size={40}
                className="mx-auto mb-4 text-gray-300"
              />

              <p className="font-medium text-gray-600">
                No trip selected. Select from the list on the left.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border-2 border-dashed border-gray-200 p-12 text-center">
              <Radio
                size={40}
                className="mx-auto mb-4 text-gray-300"
              />

              <p className="font-medium text-gray-600">
                Waiting for live data... {wsStatus}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}